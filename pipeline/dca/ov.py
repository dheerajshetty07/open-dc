import sys,time,pyarrow.dataset as ds,pyarrow.parquet as pq,pyarrow.compute as pc,pyarrow.fs as fs,os
s=fs.S3FileSystem(anonymous=True,region="us-west-2",proxy_options=os.environ.get("HTTPS_PROXY"))
W,So,E,N=-77.062,38.832,-77.024,38.884
for th,ty in [l.split("/") for l in sys.argv[1:]]:
    t=time.time(); d=ds.dataset(f"overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/",filesystem=s,format="parquet")
    f=(pc.field("bbox","xmin")<E)&(pc.field("bbox","xmax")>W)&(pc.field("bbox","ymin")<N)&(pc.field("bbox","ymax")>So)
    T=d.to_table(filter=f); pq.write_table(T,f"ov_{ty}.parquet"); print(ty,len(T),round(time.time()-t),flush=True)
