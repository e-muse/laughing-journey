from flask import Blueprint, render_template, abort, redirect, url_for, g, session, request, jsonify

from data import SESSIONS, MIN_PARTICIPANTS
from services.distribution import distribute_teams

bp = Blueprint('result', __name__, url_prefix='/session')


@bp.route('/<session_id>/result')
def view(session_id):
    session_data = SESSIONS.get(session_id)
    if not session_data:
        abort(404)
    if not g.user or session.get('code') != session_id:
        return redirect(url_for('main.join', code=session_id))
    if not session_data.get('teams'):
        return redirect(url_for('session.view', session_id=session_id))

    by_id = {p['id']: p for p in session_data['participants']}
    teams_full = [
        [by_id[pid] for pid in team if pid in by_id]
        for team in session_data['teams']
    ]

    return render_template(
        'result.html',
        session=session_data,
        current_user=g.user,
        teams=teams_full,
    )


@bp.route('/<session_id>/distribute', methods=['POST'])
def distribute(session_id):
    session_data = SESSIONS.get(session_id)
    if not session_data:
        abort(404)
    if not g.user or session.get('code') != session_id:
        return jsonify(ok=False, error='Нет прав'), 403
    if not g.user.get('organizer'):
        return jsonify(ok=False, error='Нет прав'), 403

    participants = session_data['participants']
    if len(participants) < MIN_PARTICIPANTS:
        return jsonify(ok=False, error=f'Нужно минимум {MIN_PARTICIPANTS} участников'), 400

    eligible = [p for p in participants if p.get('survey')]
    if len(eligible) < MIN_PARTICIPANTS:
        return jsonify(ok=False, error='Не все участники заполнили анкету'), 400

    data = request.get_json(silent=True) or {}
    params = session_data.get('distribution_params') or {}
    mode = data.get('mode') or params.get('mode') or 'size'
    value = data.get('value')
    if value is None:
        value = params.get('value') or 3
    try:
        value = max(1, int(value))
    except (TypeError, ValueError):
        value = 3

    if mode == 'count':
        teams = distribute_teams(eligible, team_count=value)
    else:
        teams = distribute_teams(eligible, team_size=value)

    session_data['teams'] = teams
    session_data['distribution_params'] = {'mode': mode, 'value': value}

    return jsonify(ok=True, redirect=url_for('result.view', session_id=session_id))