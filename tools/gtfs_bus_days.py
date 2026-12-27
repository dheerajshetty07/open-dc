# departures per stop from the current feed, three service days, stops inside the map only -> compact json
import duckdb,json,sys,os,tempfile,zipfile
Z='raw/gtfs_bus_20261223/mdb-1846-202612230046.zip'; T='raw/gtfs_bus_20261223/x'; os.makedirs(T,exist_ok=True)
z=zipfile.ZipFile(Z)
for n in('stops.txt','trips.txt','calendar.txt','calendar_dates.txt','stop_times.txt'): z.extract(n,T)
c=duckdb.connect(); c.execute("set memory_limit='1200MB'; set threads=2")
R=lambda n:f"read_csv('{T}/{n}',all_varchar=true)"
print(c.execute(f"describe select * from {R('stop_times.txt')}").fetchall()); print(c.execute(f"describe select * from {R('trips.txt')}").fetchall()); print(c.execute(f"select * from {R('stops.txt')} limit 2").fetchall())
out={}
for day,dow in(('20270113','wednesday'),('20270109','saturday'),('20270110','sunday')):
    q=f"""with s as (select service_id from {R('calendar.txt')} where {dow}='1' and start_date<='{day}' and end_date>='{day}' and service_id not in (select service_id from {R('calendar_dates.txt')} where date='{day}' and exception_type='2') union select service_id from {R('calendar_dates.txt')} where date='{day}' and exception_type='1'),
    st as (select stop_id,stop_name,cast(stop_lat as double) la,cast(stop_lon as double) lo from {R('stops.txt')} where cast(stop_lat as double) between 38.868 and 38.925 and cast(stop_lon as double) between -77.075 and -76.985)
    select t.route_id,t.trip_headsign,x.stop_id,st.stop_name,st.la,st.lo,x.departure_time,t.trip_id,cast(x.stop_sequence as int) from {R('stop_times.txt')} x join {R('trips.txt')} t using(trip_id) join st using(stop_id) where t.service_id in (select service_id from s)"""
    r=c.execute(q).fetchall(); out[day]=r; print(day,'stop calls in map',len(r),'trips',len({a[7] for a in r}),'routes',len({a[0] for a in r}),'stops',len({a[2] for a in r}))
json.dump(out,open(T+'/days.json','w')); os.remove(T+'/stop_times.txt')
