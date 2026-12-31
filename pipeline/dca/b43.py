"""Form 41 Schedule B-43 (aircraft inventory by tail number) of one year from transtats.bts.gov -> b43_<year>.zip. b43.py year"""
import urllib.request as u,urllib.parse as p,re,http.cookiejar,sys
U="https://transtats.bts.gov/DL_SelectFields.aspx?gnoyr_VQ=GEH&QO_fu146_anzr=Nv4%20Pn44vr45"
o=u.build_opener(u.HTTPCookieProcessor(http.cookiejar.CookieJar())); o.addheaders=[("User-Agent","Mozilla/5.0")]
h=o.open(U,timeout=60).read().decode('utf8','replace')
ys=re.findall(r'<option[^>]*value="([^"]*)"',re.search(r'name="cboYear".*?</select>',h,re.S)[0]); print(ys[:6],re.findall(r'<option[^>]*value="([^"]*)"',re.search(r'name="cboGeography".*?</select>',h,re.S)[0])[:3],re.findall(r'<option[^>]*value="([^"]*)"',re.search(r'name="cboPeriod".*?</select>',h,re.S)[0]),re.findall(r'type="submit"[^>]*',h))
y=sys.argv[1]
d={k:v for k,v in re.findall(r'<input type="hidden" name="([^"]+)"[^>]*value="([^"]*)"',h)}
d.update(cboGeography="All",cboYear=y,cboPeriod="All",btnDownload="Download",chkDownloadZip="on",**{k:"on" for k in "YEAR CARRIER MANUFACTURE_YEAR SERIAL_NUMBER TAIL_NUMBER AIRCRAFT_STATUS OPERATING_STATUS NUMBER_OF_SEATS MANUFACTURER AIRCRAFT_TYPE MODEL".split()})
r=o.open(U,p.urlencode(d).encode(),timeout=100); b=r.read(); print(r.headers.get('content-type'),len(b),b[:20]); open(f"b43_{y}.zip","wb").write(b)
