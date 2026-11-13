from datetime import timedelta
from flask import Flask, g, session
from data import SESSIONS
from routes.main import bp as main_bp
from routes.session import bp as session_bp
from routes.survey import bp as survey_bp
from routes.result import bp as result_bp

app = Flask(__name__)
app.secret_key = 'dev-secret-change-me'
app.permanent_session_lifetime = timedelta(days=7)


@app.before_request
def load_current_user():
    g.user = None
    code = session.get('code')
    user_id = session.get('user_id')
    if not code or user_id is None or code not in SESSIONS:
        return
    data = SESSIONS[code]
    for p in data['participants']:
        if p['id'] == user_id:
            g.user = p
            return
    if user_id == data.get('organizer_id'):
        g.user = {
            'id': data['organizer_id'],
            'name': data['organizer'],
            'connected': True,
            'survey': False,
            'organizer': True,
            'in_distribution': False,
        }


app.register_blueprint(main_bp)
app.register_blueprint(session_bp)
app.register_blueprint(survey_bp)
app.register_blueprint(result_bp)

if __name__ == '__main__':
    app.run()