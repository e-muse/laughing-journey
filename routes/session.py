import re

from flask import Blueprint, render_template, request, abort, redirect, url_for, jsonify, g, session

from data import SESSIONS, MIN_PARTICIPANTS

bp = Blueprint('session', __name__, url_prefix='/session')


@bp.route('/<session_id>')
def view(session_id):
    session_data = SESSIONS.get(session_id)
    if not session_data:
        abort(404)
    if not g.user or session.get('code') != session_id:
        return redirect(url_for('main.join', code=session_id))
    return render_template(
        'session.html',
        session=session_data,
        current_user=g.user,
        min_participants=MIN_PARTICIPANTS,
    )


@bp.route('/<session_id>/data')
def data(session_id):
    session_data = SESSIONS.get(session_id)
    if not session_data:
        return jsonify(ok=False), 404
    if not g.user or session.get('code') != session_id:
        return jsonify(ok=False, removed=True), 403
    return jsonify(
        ok=True,
        participants=session_data['participants'],
        organizer_in_distribution=session_data.get('organizer_in_distribution', False),
        teams_ready=bool(session_data.get('teams')),
    )


@bp.route('/<session_id>/add-participant', methods=['POST'])
def add_participant(session_id):
    session_data = SESSIONS.get(session_id)
    if not session_data:
        abort(404)

    if not g.user or session.get('code') != session_id or not g.user.get('organizer'):
        return jsonify(ok=False, error='Нет прав'), 403

    data = request.get_json(silent=True) or {}
    name = re.sub(r'\s+', ' ', (data.get('name') or '')).strip()
    if len(name) < 2:
        return jsonify(ok=False, error='Введите имя участника (не менее 2 символов)'), 400

    if name.lower() == session_data['organizer'].lower():
        return jsonify(ok=False, error='Имя совпадает с именем организатора'), 400

    participants = session_data['participants']
    if any(p['name'].lower() == name.lower() for p in participants):
        return jsonify(ok=False, error='Такой участник уже есть в списке'), 400

    taken = {session_data['organizer_id']} | {p['id'] for p in participants}
    new_id = max(taken) + 1
    participants.append({
        'id': new_id,
        'name': name,
        'connected': False,
        'survey': False,
        'organizer': False,
    })

    session_data['teams'] = None

    return jsonify(ok=True, participants=participants, teams_ready=False)


@bp.route('/<session_id>/remove-participant', methods=['POST'])
def remove_participant(session_id):
    session_data = SESSIONS.get(session_id)
    if not session_data:
        abort(404)

    if not g.user or session.get('code') != session_id or not g.user.get('organizer'):
        return jsonify(ok=False, error='Нет прав'), 403

    data = request.get_json(silent=True) or {}
    target_id = data.get('id')
    if not isinstance(target_id, int):
        return jsonify(ok=False, error='Некорректный id'), 400

    participants = session_data['participants']
    target = next((p for p in participants if p['id'] == target_id), None)
    if not target:
        return jsonify(ok=False, error='Участник не найден'), 404
    if target.get('organizer'):
        return jsonify(ok=False, error='Нельзя удалить организатора'), 400
    if target_id == g.user['id']:
        return jsonify(ok=False, error='Нельзя удалить себя'), 400

    participants.remove(target)

    session_data['teams'] = None

    return jsonify(ok=True, participants=participants, teams_ready=False)