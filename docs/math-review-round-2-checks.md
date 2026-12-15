# 第二轮审查复算附录

[返回审查报告](math-review-round-2.md)

代码使用 Python 3 和 NumPy，在项目根目录运行，读取教材已有的周表数据。将下方代码保存到临时文件即可复查。只读项目数据时运行 59 组检查。另传入 [UCI Bike Sharing](https://archive.ics.uci.edu/static/public/275/bike+sharing+dataset.zip) 原始压缩包解出的 `hour.csv` 时，额外复核数据划分、周表、验证误差和测试指标，共 63 组。两种方式均不写入项目。

本次运行使用 NumPy 2.2.4。每组检查可含多个数值。默认使用绝对误差容限 1e−9，舍入结果采用显示末位半个单位，中心差分采用 1e−8。代码中 12.4、10.4.6、C3.2 等反例验证的是报告所述边界。断言全部通过不能替代一般证明。

```bash
python3 /tmp/linear-round2.py
python3 /tmp/linear-round2.py /path/to/hour.csv
```

```python
from pathlib import Path
import json
import numpy as np
from numpy.linalg import lstsq, matrix_power, norm, eigvalsh, det, solve, svd, matrix_rank
a = np.array
def check(ch, got, expected, tol=1e-9):
    np.testing.assert_allclose(got, expected, rtol=0, atol=tol, err_msg=ch)
    print(ch, np.round(np.asarray(got,dtype=float), 8).tolist())

# 核心册
B = a([[1,1],[0,1]])
check('1.7', B @ [1,2], [3,2])
T = a([[1,2],[0,1],[2,-1]])
check('2.3', a([-2,5,1]) @ T, [0,0])
check('3.6', solve([[2,-1],[-1,2]], [[1,0,1],[0,1,1]]),
      [[2/3,1/3,1],[1/3,2/3,1]])
E = a([[1,0,0],[1,1,1]])
check('4.1', E @ a([[1,0],[1,-1],[0,1]]), [[1,0],[2,0]])
M = a([[.5,.5],[.25,.75]])
check('5.6', a([1,-1]) @ matrix_power(M,3) @ [10,4], 3/32)
A = a([[1,0],[0,1],[1,1],[2,-1]]) @ a([[1,0,1],[0,1,1]])
check('6.5', [matrix_rank(A), norm(A@[-1,-1,1])], [2,0])
check('7.3', det([[0,2,0],[1,3,0],[0,4,5]]), -10)
v = a([1,2])
check('8.4', v @ (B.T @ B) @ v, 13)
H = a([[3,2,1],[2,3,1],[1,2,3],[1,1,1]])
y = a([39,34,26,16.75])
x = lstsq(H,y,rcond=None)[0]
r = y-H@x
check('9.4', r*9, [-1,0,-1,4])
check('9.4 SSE', r@r, 2/9)
J = a([[2,1],[0,2]])
check('10.4', matrix_power(J,5)[:,1], [80,32])
check('10.4.6', solve(B,J@B), J)
check('11.1', eigvalsh([[4,2],[2,1]]), [0,5])
D = np.diag([1,.001])
check('12.4', [np.linalg.cond(D), norm(D @ (a([1,1])/np.sqrt(2)))],
      [1000,np.sqrt(.5000005)])
P = a([[1,1],[1,.99]])
check('13.3', [np.linalg.cond(P,np.inf),norm(solve(P,[.01,-.01]),np.inf)], [400,2])
S = a([[1,0],[1/np.sqrt(2)]*2,[0,1]])
y = a([4.1,5.8/np.sqrt(2),2.1])
x = lstsq(S,y,rcond=None)[0]
check('14.6', [*x,norm(y-S@x),.2*norm(np.linalg.pinv(S)[0])],
      [4,2,.2,.1*np.sqrt(3)])

# 专题 A
M = a([[1,-.5,-1],[1,1.5,0],[1,-.5,1],[1,1.5,2]])
y = a([2,1,2,5])
x = lstsq(M,y,rcond=None)[0]
check('A1.1', [*x,norm(y-M@x)], [2,0,1,2])
A = np.diag([1.,9.])
x = a([3.,1/3])
for _ in range(2):
    r = -A@x
    x += (r@r)/(r@A@r)*r
check('A2.3', x, [1.92,16/75])
check('A3.2', [norm(np.diag([4-t,1]),2) for t in [3,4,5]], [1,1,1])
X = a([[1,2],[2,1],[4,5],[5,4]])
check('A4.1–3', eigvalsh(np.cov(X.T)), [2/3,6])
for deg,ref in [(2,1.0289),(21,.1012),(22,.0969),(26,.0828)]:
    th = np.deg2rad(deg)
    W = np.linalg.inv([[1,0],[np.cos(th),np.sin(th)]])
    check('A5.6/'+str(deg), .013*norm(W,2)+np.pi/180*norm(W[:,1])+.0021, ref, .00005)
week = a(json.loads(Path('src/data/bike-week.json').read_text())['week'])
u,s,vh = svd(week,full_matrices=False)
check('A6.3 SVD', s, [2623.26,726.43,105.86,47.19,27.45,14.73,12.99], .005)
for k,ref in [(1,[56.81,214.69]),(2,[9.31,45.48]),(3,[4.48,15.26])]:
    e = week - (u[:,:k]*s[:k]) @ vh[:k]
    check('A6.3/'+str(k),[np.sqrt(np.mean(e**2)),np.max(abs(e))],ref,.005)
t = svd(week-week.mean(axis=0), compute_uv=False)
check('A6.3 PCA', 100*t[0]**2/(t@t),96.75,.005)

# 专题 B
V = a([[0,0],[4,0],[4,2],[2,4],[0,4]])
check('B1.6', V@[2,3], [0,8,14,16,12])
A = a([[1,0],[0,1],[1,1]])
p = a([0,1,2])
check('B2.4', [*(A.T@p),p@[4,4,6]], [2,3,16])
P = a([[0,.5,.5,0],[0,0,1,0],[.5,0,0,.5],[.25]*4])
for alpha,steps in [(.50,16),(.85,28),(.99,37)]:
    r = np.ones(4)/4
    first = {}
    for i in range(1,100):
        z = alpha*r@P+(1-alpha)/4
        delta = norm(z-r,1)
        r = z
        err = alpha*delta/(1-alpha)
        if min(r[2]-r[0],r[0]-r[1])>err: first.setdefault('rank',i)
        if np.all(np.round(r-err/2,6)==np.round(r+err/2,6)): first.setdefault('digits',i)
        if delta<1e-8: first.setdefault('delta',i)
    check('B3.6/'+str(alpha),first['delta'],steps)
    if alpha==.85:
        check('B3.6 rank/digits',[first['rank'],first['digits']],[7,27])
        check('B3.6 limit',r,[.233994,.186671,.345341,.233994],.0000005)
wave = np.sin(2*np.pi*50.5*np.arange(1000)/1000)
check('B4.6',abs(np.fft.rfft(wave,4000)[[200,204,202]])/500,[.6397,.6336,1],.00005)
check('B5.2',solve([[.8,-.3],[-.1,.6]],[5,7]),[34/3,122/9])

# 专题 C
def gradient(f,x):
    return a([(f(x+v)-f(x-v))/(2e-5) for v in np.eye(len(x))*1e-5])
check('C1.3',gradient(lambda w: norm(w.reshape(2,2)@[2,1]-[1,1])**2/2,
                       a([1.,0,0,1])), [2,1,0,0],1e-8)
check('C2.6',gradient(lambda x: (x[2]*(2*x[0]+x[1])-4)**2/2,
                       a([1.,2,3])),[48,24,32],1e-8)
t = np.arange(4)
x = a([2.,.4])
for i in range(3):
    u = np.exp(t*x[1])
    h = lstsq(np.column_stack([u,t*x[0]*u]),[2,3.2,5.1,7.9]-x[0]*u,rcond=None)[0]
    if i==0: check('C3.6 step',h,[.031716,.059075],.0000005)
    x += h
check('C3.6 fit',x,[2.040591,.452214],.0000005)
X = a([[1,0,0],[0,0,-1],[0,1,0]])
Z = a([[0,-1,0],[1,0,0],[0,0,1]])
n = a([1,-1,1])/np.sqrt(3)
K = np.cross(n,np.eye(3)).T
check('C4.3',np.eye(3)+np.sqrt(3)/2*K+1.5*K@K,X@Z)
th = np.pi/180
s,c = np.sin(th),np.cos(th)
R = a([[c,-s],[s,c]])
V = a([[s,c-1],[1-c,s]])/th
d = [101,42]-R@[100,40]
check('C5.6',[*solve(V,[2,-1]),*solve(V,d)],[1.99122,-1.01743,1.71556,.24589],.000005)
R = Z.T@X@X
offset = a([20,20,500])
check('C6.6 point',Z@(R@[-80,20,500]+offset)+[100,100,0],[0,100,0])
pc = -R.T@offset
check('C6.6 pixel',[320,240]+pc[:2]*500/pc[2],[340,260])
check('appendix 2',np.linalg.pinv([[1,0,0],[0,1,0],[1,0,0]])@[2,3,4],[3,3,0])

# 定义和边界
W = a([[1.,0.]])
check('C3.2 wide', [matrix_rank(W),norm(W@[0,1])],[1,0])
check('QR normalize', norm(a([2.,0.])), 2)
check('QR repeated', norm(a([2.,0.])-a([1.,0.])*2),0)
check('12.4 gain', norm(np.diag([3.,1.])@a([1.,1.])/np.sqrt(2)),np.sqrt(5))
check('14.4 interval',[4.1-.12,5.8+np.sqrt(2)*.12-(2.1-.12)],[3.98,3.98970563],1e-8)
check('C3.6 polynomial', np.polynomial.polynomial.polyval([1.571788,1.571789],
      [3.2,8.2,23.7,1.1,12.6,-6,1.5,-5.1])>0,[True,False])

# 给定原始小时表时，按时段消去岭回归的修正项，再只求两项公共系数
import csv, sys, hashlib
if len(sys.argv)>1:
    path = Path(sys.argv[1])
    if hashlib.sha256(path.read_bytes()).hexdigest() != 'e03de4ee4ef4dc376ac6e04bf829673c6269e8eba5c60fa121640fa2f829504f':
        raise ValueError('请先核对 hour.csv 文件版本')
    with path.open(encoding='utf-8-sig',newline='') as f:
        rows = list(csv.DictReader(f))
    date = a([r['dteday'] for r in rows])
    g = a([int(r['weekday'])*24+int(r['hr']) for r in rows])
    y = a([float(r['cnt']) for r in rows])
    X = np.column_stack([np.ones(len(rows)),date>='2012-01-01'])
    train = date<'2012-07-01'
    test = date>='2012-10-01'
    valid = ~(train|test)
    check('A6 split',[train.sum(),valid.sum(),test.sum()],[13003,2208,2168])
    D = np.bincount(g[train])
    s = np.bincount(g[train],weights=y[train])
    R = np.column_stack([D,np.bincount(g[train],weights=X[train,1])])
    check('A6 table max diff',abs(s/D-week.ravel()).max(),0,5.1e-9)
    scores,pred = [],[]
    for lam in [.1,1,10,100]:
        H = R.T/(D+lam)
        beta = solve(X[train].T@X[train]-H@R, X[train].T@y[train]-H@s)
        adj = (s-R@beta)/(D+lam)
        err = X@beta+adj[g]-y
        scores.append(np.sqrt(np.mean(err[valid]**2)))
        pred.append(err)
    check('A6 valid',scores,[139.33,140.28,149.10,193.81],.005)
    e = pred[np.argmin(scores)][test]
    check('A6 test',[np.sqrt(np.mean(e*e)),abs(e).mean(),e.mean()],[118.65,83.64,-3.83],.005)

# 前言、附录与反例
check('preface harvest',solve([[3,2,1],[2,3,1],[1,2,3]],[39,34,26]),[9.25,4.25,2.75])
check('preface projection',lstsq([[1],[2]],[3,4],rcond=None)[0],[2.2])
check('appendix 1',np.linalg.pinv([[1,1]])@[6],[3,3])
check('appendix 3',[x*y*(x-y)*(x-2*y) for x,y in [(1,0),(0,1),(1,1),(2,1),(3,1)]],[0,0,0,0,6])
check('appendix 4',[32+2*(36-32),2*1.5,32+8*(33-32),8*.25],[40,3,40,2])
check('12 summary',det(np.diag([1,-1])),-1)

```
