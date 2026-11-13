"""
Заглушка алгоритма распределения.

Сейчас — равномерное случайное распределение участников по командам.
В будущем планируется учёт технических навыков и мотивационных характеристик
(см. README.md, раздел «Принцип работы»).

Функция НЕ учитывает навыки и мотивацию. Только размер команды / количество команд.
В распределение попадают только участники с заполненной анкетой (survey=True).
"""

import random


def distribute_teams(participants, team_size=None, team_count=None):
    """
    participants — список участников [{'id': int, ...}, ...]
    team_size    — размер одной команды (если задан)
    team_count   — количество команд (если задан)

    Возвращает: список команд [[id, id, ...], [id, id, ...], ...]
    """
    ids = [p['id'] for p in participants if p.get('survey')]
    total = len(ids)
    if total == 0:
        return []

    random.shuffle(ids)

    if team_count and team_count > 0:
        n_teams = min(team_count, total)
    elif team_size and team_size > 0:
        n_teams = max(1, (total + team_size - 1) // team_size)
    else:
        n_teams = 1

    teams = [[] for _ in range(n_teams)]
    for i, pid in enumerate(ids):
        teams[i % n_teams].append(pid)

    return teams