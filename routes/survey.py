from flask import Blueprint, render_template, abort, redirect, url_for, g, session, request, jsonify

from data import SESSIONS

bp = Blueprint('survey', __name__, url_prefix='/session')


@bp.route('/<session_id>/survey')
def view(session_id):
    session_data = SESSIONS.get(session_id)
    if not session_data:
        abort(404)
    if not g.user or session.get('code') != session_id:
        return redirect(url_for('main.join', code=session_id))
    if g.user.get('organizer') and not session_data.get('organizer_in_distribution'):
        return redirect(url_for('session.view', session_id=session_id))

    existing = session_data.get('responses', {}).get(str(g.user['id']), {})
    return render_template(
        'survey.html',
        session=session_data,
        current_user=g.user,
        existing=existing,
    )


@bp.route('/<session_id>/survey', methods=['POST'])
def submit(session_id):
    session_data = SESSIONS.get(session_id)
    if not session_data:
        abort(404)
    if not g.user or session.get('code') != session_id:
        return jsonify(ok=False, error='Нет прав'), 403
    if g.user.get('organizer') and not session_data.get('organizer_in_distribution'):
        return jsonify(ok=False, error='Нет доступа'), 403

    data = request.get_json(silent=True) or {}
    if not isinstance(data, dict) or not data:
        return jsonify(ok=False, error='Пустые ответы'), 400

    if 'responses' not in session_data:
        session_data['responses'] = {}
    session_data['responses'][str(g.user['id'])] = data

    for p in session_data['participants']:
        if p['id'] == g.user['id']:
            p['survey'] = True
            break

    session_data['teams'] = None

    return jsonify(ok=True)