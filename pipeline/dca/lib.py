"""Shared by the scripts of the Virginia bank. They run in raw/dca, see run.sh"""
import sys,os; from pathlib import Path; ROOT=Path(__file__).resolve().parents[2]; sys.path.insert(0,str(ROOT/'pipeline')); PUB=ROOT/'public/data'
import numpy as np,shapely,pyarrow.parquet as pq
from pyproj import Transformer
D=''; OX,OY=396943,135739; X0,Z0,X1,Z1=-1536,1024,640,5760
T=Transformer.from_crs(4326,26985,always_xy=True)
def geo(w):
    g=shapely.from_wkb(w)
    def f(c): e,n=T.transform(c[:,0],c[:,1]); return np.c_[e-OX+.199,OY-n+.865]
    return shapely.transform(g,f)
def ov(t): 
    R=pq.read_table(D+f'ov_{t}.parquet').to_pylist()
    for r in R: r['g']=geo(r['geometry'])
    return R
