import random
import string

from flask import Blueprint, render_template, request, redirect, url_for, abort, session, jsonify

from data import SESSIONS

bp = Blueprint('main', __name__)


def generate_code():
    chars = string.ascii_uppercase + string.digits
    while True:
        code = ''.join(random.choices(chars, k=4)) + '-' + ''.join(random.choices(chars, k=4))
        if code not in SESSIONS:
            return code


@bp.route('/')
def index():
    return render_template('index.html')


@bp.route('/create', methods=['GET'])
def create():
    return render_template('create.html')


@bp.route('/create', methods=['POST'])
def create_post():
    data = request.get_json(silent=True) or {}

    title = (data.get('title') or '').strip()
    organizer = (data.get('organizer') or '').strip()
    password = (data.get('password') or '').strip()
    extra = data.get('participants') or []

    if len(title) < 2:
        return jsonify(ok=False, error='Введите название сессии'), 400
    if len(organizer) < 2:
        return jsonify(ok=False, error='Введите ваше имя'), 400

    code = generate_code()

    organizer_id = 1
    organizer_in_distribution = data.get('participate') is True

    participants = []
    next_id = 2

    if organizer_in_distribution:
        participants.append({
            'id': organizer_id,
            'name': organizer,
            'connected': True,
            'survey': False,
            'organizer': True,
        })

    organizer_lower = organizer.lower()

    for raw in extra:
        name = str(raw).strip()
        if len(name) < 2:
            continue
        if name.lower() == organizer_lower:
            continue
        if any(p['name'].lower() == name.lower() for p in participants):
            continue
        participants.append({
            'id': next_id,
            'name': name,
            'connected': False,
            'survey': False,
            'organizer': False,
        })
        next_id += 1

    SESSIONS[code] = {
        'id': code,
        'code': code,
        'title': title,
        'organizer': organizer,
        'organizer_id': organizer_id,
        'organizer_in_distribution': organizer_in_distribution,
        'password': password,
        'participants': participants,
        'responses': {},
        'teams': None,
        'distribution_params': None,
    }

    session.permanent = True
    session['user_id'] = organizer_id
    session['code'] = code

    return jsonify(ok=True, code=code)


@bp.route('/join')
def join():
    code = request.args.get('code', '').strip().upper()
    session_data = SESSIONS.get(code)
    if not session_data:
        return redirect(url_for('main.index'))

    people = [{'id': p['id'], 'name': p['name'], 'organizer': bool(p.get('organizer'))} for p in session_data['participants']]
    if not any(p['organizer'] for p in people):
        people.insert(0, {
            'id': session_data['organizer_id'],
            'name': session_data['organizer'],
            'organizer': True,
        })

    return render_template(
        'join.html',
        session=session_data,
        has_password=bool(session_data.get('password')),
        people=people,
    )


@bp.route('/join/<session_id>', methods=['POST'])
def join_post(session_id):
    session_data = SESSIONS.get(session_id)
    if not session_data:
        abort(404)

    data = request.get_json(silent=True) or {}
    name = (data.get('name') or '').strip()
    if len(name) < 2:
        return jsonify(ok=False, error='Введите имя'), 400

    is_organizer = name.lower() == session_data['organizer'].lower()
    if is_organizer:
        if session_data.get('password'):
            provided = (data.get('password') or '').strip()
            if provided != session_data['password']:
                return jsonify(ok=False, error='Неверный пароль'), 403
        session.permanent = True
        session['user_id'] = session_data['organizer_id']
        session['code'] = session_id
        return jsonify(ok=True, code=session_id)

    participants = session_data['participants']
    person = next((p for p in participants if p['name'].lower() == name.lower()), None)

    if person is None:
        taken = {session_data['organizer_id']} | {p['id'] for p in participants}
        new_id = max(taken) + 1
        person = {
            'id': new_id,
            'name': name,
            'connected': True,
            'survey': False,
            'organizer': False,
        }
        participants.append(person)
    else:
        person['connected'] = True

    session.permanent = True
    session['user_id'] = person['id']
    session['code'] = session_id

    return jsonify(ok=True, code=session_id)


@bp.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('main.index'))