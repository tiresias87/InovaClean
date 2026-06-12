from datetime import datetime

from app.services.scheduling_service import intervals_overlap


def moment(hour: int) -> datetime:
    return datetime(2026, 6, 1, hour, 0)


def test_detects_overlapping_service_intervals():
    assert intervals_overlap(moment(9), moment(12), moment(11), moment(13)) is True


def test_allows_adjacent_service_intervals():
    assert intervals_overlap(moment(9), moment(12), moment(12), moment(15)) is False


def test_detects_interval_contained_inside_another():
    assert intervals_overlap(moment(9), moment(17), moment(10), moment(11)) is True

