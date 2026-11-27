import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from services.tracker import Tracker

def test_same_pothole_counts_once():
    t = Tracker(frame_diag=1000, max_gap_frames=20)
    for i, y in enumerate([100, 140, 190, 250]):          # same pothole drifting down the frame
        t.update([{"confidence": 0.6 + i * 0.05, "bbox": [300, y, 380, y + 60]}], i * 5, i * 0.2)
    assert len(t.confirmed(2)) == 1

def test_two_distinct_potholes():
    t = Tracker(frame_diag=1000, max_gap_frames=20)
    t.update([{"confidence": .8, "bbox": [50, 50, 120, 110]}, {"confidence": .7, "bbox": [800, 600, 900, 680]}], 0, 0)
    t.update([{"confidence": .8, "bbox": [55, 70, 125, 130]}, {"confidence": .7, "bbox": [805, 620, 905, 700]}], 5, .2)
    assert len(t.confirmed(2)) == 2

def test_single_frame_noise_dropped():
    t = Tracker(frame_diag=1000, max_gap_frames=20)
    t.update([{"confidence": .3, "bbox": [10, 10, 40, 40]}], 0, 0)
    assert len(t.confirmed(2)) == 0
