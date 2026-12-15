"""Reproduce A6 with Python 3 and NumPy.
Usage: python bike_week.py hour.csv [--web-data bike-week.json]
H. Fanaee-T (2013), Bike Sharing, https://doi.org/10.24432/C5W894
CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
Fanaee-T & Gama (2014). Event labeling combining ensemble detectors and background knowledge.
https://doi.org/10.1007/s13748-013-0040-3
Optional JSON contains training aggregates, fitted factors and selected observations.
"""
import argparse
import csv
from datetime import date
import hashlib
import json
from pathlib import Path

import numpy as np


def metrics(actual, predicted):
    error = predicted - actual
    total = np.sum((actual - actual.mean()) ** 2)
    return (np.sqrt(np.mean(error ** 2)), np.mean(abs(error)), error.mean(),
            1 - np.sum(error ** 2) / total if total else np.nan)


def show_scores(name, actual, predicted):
    scores = metrics(actual, predicted)
    print(name, len(actual), *(f"{s:.5f}" if np.isfinite(s) else "未定义" for s in scores))


def decompose(name, actual, reference, approximation):
    # prediction - observation = (prediction - reference) + (reference - observation)
    gap = reference - actual
    change = approximation - reference
    print(name, "原均方、改动均方、交叉项、合计、合计开方",
          *(f"{x:.5f}" for x in (np.mean(gap**2), np.mean(change**2),
                                2 * np.mean(gap * change), np.mean((gap + change)**2),
                                np.sqrt(np.mean((gap + change)**2)))))


def baseline(path, rows):
    raw_hash = hashlib.sha256(path.read_bytes()).hexdigest()
    keys = [(r["dteday"], int(r["hr"])) for r in rows]
    key_hash = hashlib.sha256(json.dumps(keys).encode()).hexdigest()
    data_hash = hashlib.sha256(json.dumps(rows, sort_keys=True).encode()).hexdigest()
    print("hour.csv SHA-256", raw_hash)
    if raw_hash == "e03de4ee4ef4dc376ac6e04bf829673c6269e8eba5c60fa121640fa2f829504f":
        print("教材原始文件，17,379 条记录。")
        return True
    if key_hash != "927f710e8e3cb47fb73981642170b66a4863135598614b616d441a98c0a1b858":
        print(f"自选数据，日期小时键与教材不同。实有 {len(rows)} 行，基准 17379 行。")
    elif data_hash != "ad6faf0e4ef519972075e834084e50f9f23d5e4926be42698f1e549410cbf776":
        print("自选数据，日期小时键相同，但字段内容有变化。")
    else:
        print("记录与教材相同，文件格式、编码、换行或排列不同。")
        return True
    return False



def main(path, web_data=None):
    if web_data and web_data.resolve() == path.resolve():
        raise ValueError("图表文件不能覆盖原始记录。")
    with path.open(encoding="utf-8-sig", newline="") as source:
        rows = sorted(csv.DictReader(source), key=lambda r: (r["dteday"], int(r["hr"])))
    dates = np.array([r["dteday"] for r in rows])
    hours = np.array([int(r["hr"]) for r in rows])
    weekday = np.array([int(r["weekday"]) for r in rows])  # Sunday is 0.
    weather = np.array([int(r["weathersit"]) for r in rows])
    y = np.array([int(r["cnt"]) for r in rows])
    if not rows or dates[0] < "2011-01-01" or dates[-1] > "2012-12-31":
        raise ValueError("请使用 2011–2012 年的小时记录。")
    if np.any((hours < 0) | (hours > 23)) or len(set(zip(dates, hours))) != len(rows):
        raise ValueError("发现无效小时或重复日期和小时。")
    if any(date.fromisoformat(r["dteday"]).isoweekday() % 7 != int(r["weekday"]) or
           int(r["cnt"]) != int(r["casual"]) + int(r["registered"]) for r in rows):
        raise ValueError("星期或租借次数与原记录不符。")
    train = dates < "2012-07-01"
    valid = (dates >= "2012-07-01") & (dates < "2012-10-01")
    test = dates >= "2012-10-01"
    if not all(mask.any() for mask in (train, valid, test)):
        raise ValueError("训练、验证和测试时段都需要观测。")
    standard = baseline(path, rows)
    print("日期、行数、平均数、中位数、最大值", dates[0], dates[-1], len(rows),
          y.mean(), np.median(y), max(y))
    grid = np.arange(np.datetime64("2011-01-01T00"), np.datetime64("2013-01-01T00"))
    missing = np.setdiff1d(grid, dates.astype("datetime64[h]") + hours.astype("timedelta64[h]"))
    print("缺少的日期小时数、前三项", len(missing), missing[:3])
    for name, mask in (("训练", train), ("验证", valid), ("测试", test)):
        print(name, "小时数、平均数", mask.sum(), y[mask].mean())

    # Projection onto the 168 slot indicators, without a dense N by N projector.
    slot = 24 * weekday + hours
    counts = np.bincount(slot[train], minlength=168)
    if np.any(counts == 0):
        raise ValueError("训练集中有未观测的星期和小时组合。")
    totals = np.bincount(slot[train], weights=y[train], minlength=168)
    means = totals / counts
    week = means.reshape(7, 24)
    print("每格行数范围", counts.min(), counts.max())
    print("周一三点及八点的行数、总数、均值",
          [(int(counts[g]), int(totals[g]), float(means[g])) for g in (27, 32)])
    print("八点各格均值", week[:, 8].round(4))
    u, singular, vt = np.linalg.svd(week, full_matrices=False)
    # Fix paired signs for comparison with the diagrams in the book.
    for j, h, sign in [(0, 17, 1), (1, 8, -1), (2, 8, 1)]:
        if vt[j, h] * sign < 0:
            u[:, j] *= -1
            vt[j] *= -1
    weights = u * singular
    print("奇异值", singular.round(4))
    print("第二项的星期权重、8/14/17 时的曲线值", weights[:, 1].round(4), vt[1, [8, 14, 17]])
    for k in (1, 2, 3):
        approx = weights[:, :k] @ vt[:k]
        print("秩、分开存储个数、保留能量、每格 RMSE、最大绝对误差", k, 32*k,
              f"{sum(singular[:k]**2) / sum(singular**2):.8f}",
              f"{np.sqrt(np.mean((week - approx)**2)):.5f}", f"{np.max(abs(week - approx)):.5f}")
    rank_two = weights[:, :2] @ vt[:2]
    worst = np.unravel_index(np.argmax(abs(rank_two - week)), week.shape)
    print("秩二最差格的星期、小时、均值、重构", *worst, week[worst], rank_two[worst])
    centered = week - week.mean(axis=0)
    sc = np.linalg.svd(centered, compute_uv=False)
    print("列中心化后八点的中心、第一奇异值、解释方差比例",
          week[:, 8].mean(), sc[0], sc[0]**2 / (sc @ sc))
    lookup = means[slot]
    compressed = rank_two.ravel()[slot]
    decompose("训练", y[train], lookup[train], compressed[train])
    decompose("验证", y[valid], lookup[valid], compressed[valid])

    # Residualize the year indicator within each training slot.
    year = (dates >= "2012-01-01").astype(float)
    fraction = np.bincount(slot[train], weights=year[train], minlength=168) / counts
    z0 = year[train] - fraction[slot[train]]
    if not z0.any():
        raise ValueError("无法将年份和时段效应分离。")
    d = (z0 @ (y[train] - lookup[train])) / (z0 @ z0)
    control = lookup + d * (year - fraction[slot])
    print("不惩罚的年份差额、周一八点的 2012 比例及拟合值",
          d, fraction[32], means[32] + d * (1 - fraction[32]))
    design = np.column_stack((np.ones(len(rows)), year, np.eye(168)[slot]))
    coefficients = np.linalg.lstsq(design[train, 1:], y[train], rcond=None)[0]
    np.testing.assert_allclose(control, design[:, 1:] @ coefficients, atol=1e-8, rtol=0)
    # Fit the original four positive candidates. Do not refit on validation.
    penalty = np.column_stack((np.zeros((168, 2)), np.eye(168)))
    target = np.concatenate((y[train], np.zeros(168)))
    predictions, scores = {}, {}
    for strength in (0.1, 1, 10, 100):
        augmented = np.vstack((design[train], np.sqrt(strength) * penalty))
        beta = np.linalg.lstsq(augmented, target, rcond=None)[0]
        pred = design @ beta
        predictions[strength] = pred
        scores[strength] = metrics(y[valid], pred[valid])[0]
        print("λ、验证 RMSE、截距、年份差额、周一八点修正", strength,
              *(f"{v:.6f}" for v in (scores[strength], beta[0], beta[1], beta[34])))
    best = min(scores, key=scores.get)
    model = predictions[best]
    print("正惩罚候选中的选择", best)
    print("方案、样本量、RMSE、MAE、平均预测减实际、R²")
    show_scores("补充对照（不惩罚）验证", y[valid], control[valid])
    for label, pred in (("训练均值", np.full(len(rows), y[train].mean())),
                        ("星期小时均值", lookup), ("秩二周表", compressed), ("日历岭回归", model)):
        for name, mask in (("验证", valid), ("测试", test)):
            show_scores(label + name, y[mask], pred[mask])
    for h in (8, 17):
        mask = test & (hours == h)
        show_scores(f"测试 {h} 时", y[mask], model[mask])
    for code in range(1, 5):
        mask = test & (weather == code)
        if mask.any():
            show_scores(f"测试天气 {code}", y[mask], model[mask])
        else:
            print("测试天气", code, "无记录，无法估计")
    # Reuse two training curves, but refit their weekday weights for hourly prediction.
    # This exploratory comparison uses the validation period only.
    features = (np.eye(7)[weekday, :, None] * vt[:2, hours].T[:, None, :]).reshape(len(rows), 14)
    compact = np.column_stack((np.ones(len(rows)), year, features))
    fit, _, fit_rank, _ = np.linalg.lstsq(compact[train], y[train], rcond=None)
    compact_pred = compact @ fit
    print("两条固定曲线、星期权重、截距与年份的存储个数、设计秩", 48 + fit.size, fit_rank)
    show_scores("紧凑日历回归验证", y[valid], compact_pred[valid])
    print("紧凑日历回归周一八点验证预报", compact_pred[valid & (slot == 32)][0])
    # Test labels enter this diagnostic only after the forecasts are frozen.
    test_counts = np.bincount(slot[test], minlength=168)
    hindsight = np.bincount(slot[test], weights=y[test], minlength=168) / np.maximum(1, test_counts)
    decompose("测试期事后分组", y[test], hindsight[slot[test]], model[test])
    worst_hour = np.flatnonzero(test)[np.argmax(abs(model[test] - y[test]))]
    print("测试最大绝对误差", dates[worst_hour], hours[worst_hour],
          model[worst_hour], y[worst_hour])
    mornings = valid & (dates < "2012-07-08") & (hours == 8)
    tuesdays = test & (weekday == 2) & (hours == 17)
    for i in np.flatnonzero(mornings | tuesdays):
        print("日期、小时、格均值、秩二、日历岭、实际、假日", dates[i], hours[i],
              *(f"{v:.5f}" for v in (lookup[i], compressed[i], model[i])), y[i], rows[i]["holiday"])
    if tuesdays.any():
        print("周二 17 时均值、中位数、极差中点、标准差（分母为样本数）",
              y[tuesdays].mean(), np.median(y[tuesdays]), np.ptp(y[tuesdays])/2 + y[tuesdays].min(),
              y[tuesdays].std())
    if web_data:
        def records(mask):
            return [{"date": str(dates[i]), "day": int(weekday[i]), "actual": int(y[i]),
                     "forecast": round(float(model[i]), 8)} for i in np.flatnonzero(mask)]

        data = {"source": "H. Fanaee-T (2013), Bike Sharing, https://doi.org/10.24432/C5W894 (CC BY 4.0)",
                "week": week.round(8).tolist(), "counts": counts.reshape(7, 24).tolist(),
                "weights": weights[:, :3].round(10).tolist(), "modes": vt[:3].round(12).tolist(),
                "mornings": records(mornings), "tuesdays": records(tuesdays)}
        if not standard:
            data["source"] = "自选数据 · 与教材原始记录不同"

        web_data.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("hour_csv", type=Path)
    parser.add_argument("--web-data", type=Path, help="另存本章曲线和选定的早晚班记录为 JSON")
    args = parser.parse_args()
    main(args.hour_csv, args.web_data)
