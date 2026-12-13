"""Reproduce chapter A6 with Python 3, NumPy, and UCI Bike Sharing hour.csv.
Usage: python bike_week.py hour.csv
Data: H. Fanaee-T (2013), https://doi.org/10.24432/C5W894 (CC BY 4.0).
"""
import argparse
import csv
import hashlib
from pathlib import Path

import numpy as np


def metrics(actual, predicted):
    residual = predicted - actual
    return (np.sqrt(np.mean(residual**2)), np.mean(np.abs(residual)),
            np.mean(residual), 1 - np.sum(residual**2) / np.sum((actual - actual.mean())**2))


def main(path):
    with path.open(encoding="utf-8-sig", newline="") as source:
        rows = sorted(csv.DictReader(source), key=lambda r: (r["dteday"], int(r["hr"])))
    dates = np.array([r["dteday"] for r in rows])
    hours = np.array([int(r["hr"]) for r in rows])
    weekday = np.array([int(r["weekday"]) for r in rows])  # Sunday is 0.
    weather = np.array([int(r["weathersit"]) for r in rows])
    y = np.array([int(r["cnt"]) for r in rows])
    keys = list(zip(dates, hours))
    if len(set(keys)) != len(rows):
        raise ValueError("同一日期和小时出现重复记录，请先核对原表。")
    train = dates < "2012-07-01"
    valid = (dates >= "2012-07-01") & (dates < "2012-10-01")
    test = dates >= "2012-10-01"
    slot = 24 * weekday + hours
    counts = np.bincount(slot[train], minlength=168)
    if np.any(counts == 0):
        raise ValueError("训练集中有未观测的星期和小时组合。")
    means = np.bincount(slot[train], weights=y[train], minlength=168) / counts
    week = means.reshape(7, 24)
    u, singular, vt = np.linalg.svd(week, full_matrices=False)
    print("hour.csv SHA-256", hashlib.sha256(path.read_bytes()).hexdigest())
    print("训练、验证、测试行数", *(mask.sum() for mask in (train, valid, test)))
    print("奇异值", singular.round(2))
    rank_two = (u[:, :2] * singular[:2]) @ vt[:2]
    for k in (1, 2, 3):
        approx = (u[:, :k] * singular[:k]) @ vt[:k]
        print("秩、保留能量、每格均方根重构误差", k,
              round(sum(singular[:k]**2) / sum(singular**2), 6),
              round(np.sqrt(np.mean((week - approx)**2)), 2))

    worst_cell = np.unravel_index(np.argmax(abs(rank_two - week)), week.shape)
    print("秩二逐格最大偏差：星期（0 为周日）、小时、均值、重构",
          *worst_cell, round(week[worst_cell], 2), round(rank_two[worst_cell], 2))

    # Least-squares intercept and year effect; penalize only the 168 slot offsets.
    design = np.column_stack((np.ones(len(rows)), dates >= "2012-01-01", np.eye(168)[slot]))
    penalty = np.diag([0.0, 0.0] + [1.0] * 168)
    predictions = {}
    for strength in (0.1, 1, 10, 100):
        augmented = np.vstack((design[train], np.sqrt(strength) * penalty))
        target = np.concatenate((y[train], np.zeros(170)))
        beta = np.linalg.lstsq(augmented, target, rcond=None)[0]
        predictions[strength] = design @ beta
    scores = {s: metrics(y[valid], pred[valid])[0] for s, pred in predictions.items()}
    print("验证 RMSE", {s: round(float(value), 2) for s, value in scores.items()})
    best = min(scores, key=scores.get)
    print("选择的惩罚强度", best)
    best_pred = predictions[best]
    models = {"训练均值": np.full(len(rows), y[train].mean()),
              "星期小时均值": means[slot], "日历岭回归": best_pred}
    for label, pred in models.items():
        for period, mask in (("验证", valid), ("测试", test)):
            print(label, period, "RMSE / MAE / 平均预测减实际 / R²",
                  np.round(metrics(y[mask], pred[mask]), 3))
    # Same calendar effects, without a penalty. The slot columns already span
    # the intercept, so omit the separate intercept for this comparison.
    unpenalized = design[:, 1:]
    control = np.linalg.lstsq(unpenalized[train], y[train], rcond=None)[0]
    print("补充对照：年份和时段均不惩罚，验证 RMSE",
          round(metrics(y[valid], unpenalized[valid] @ control)[0], 2))

    for date, hour in [("2012-07-02", 8), ("2012-12-18", 17), ("2012-12-25", 17)]:
        for i in np.flatnonzero((dates == date) & (hours == hour)):
            print("单小时核对", date, hour, "训练格样本数 / 格均值 / 秩二重构 / 日历岭预测 / 实际",
                  counts[slot[i]], round(means[slot[i]], 2),
                  round(rank_two[weekday[i], hour], 2), round(best_pred[i], 2), y[i])
    for code in range(1, 5):
        mask = test & (weather == code)
        print("测试天气", code, "小时数", mask.sum(), "RMSE / MAE / 平均预测减实际 / R²",
              np.round(metrics(y[mask], best_pred[mask]), 3) if mask.sum() > 1 else "样本不足")
    worst = np.flatnonzero(test)[np.argmax(abs(best_pred[test] - y[test]))]
    print("最大绝对误差的测试小时", dates[worst], hours[worst],
          "预测与实际", round(best_pred[worst], 2), y[worst])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("hour_csv", type=Path)
    main(parser.parse_args().hour_csv)
