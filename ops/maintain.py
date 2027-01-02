"""Host-only maintenance. Never expose the Docker socket to the web app."""
import sqlite3, subprocess, re, json, sys, shutil, tempfile, tarfile, datetime, os
from pathlib import Path
from contextlib import closing
os.umask(0o077)
DATA=Path('/var/lib/docker/volumes/scrollflow_scrollflow_data/_data')
OPS=Path('/docker/scrollflow/ops')
def db():
 return sqlite3.connect((DATA/'releases.sqlite').as_uri()+'?mode=ro',uri=True,timeout=4)
def backup():
 dest=OPS/'snapshots'
 dest.mkdir(exist_ok=True)
 if shutil.disk_usage(dest).free < 3*1024**3:raise RuntimeError("Low storage")
 today='day-'+str(datetime.date.today().toordinal()%4)
 with tempfile.TemporaryDirectory(dir=dest) as tmp:
  work=Path(tmp)
  with db() as src,closing(sqlite3.connect(work/'releases.sqlite')) as target:
   src.backup(target)
   assert target.execute('pragma integrity_check').fetchone()[0]=='ok'
   ids=[i for i, in target.execute('select id from builds')]
  shutil.copyfile(DATA/'scrollflow-db.json',work/'scrollflow-db.json')
  json.loads((work/'scrollflow-db.json').read_text())
  with tarfile.open(work/'snapshot.tar.gz','w:gz') as tar:
   for f in ['releases.sqlite','scrollflow-db.json']:tar.add(work/f,arcname=f)
   for i in ids:
    if not re.fullmatch('[a-f0-9-]{36}',i):raise ValueError('Unknown build ID')
    folder=DATA/'sites'/i
    if not (folder/'public/index.html').is_file():raise RuntimeError("Missing build "+i)
    tar.add(folder,arcname='sites/'+i)
  with tarfile.open(work/'snapshot.tar.gz') as tar:
   assert len(tar.getnames())>=len(ids)+2
  os.replace(work/'snapshot.tar.gz',dest/(today+'.tar.gz'))
 print('Verified',len(ids),'saved builds')
def monitor():
 import urllib.request, time
 started=time.monotonic()
 with urllib.request.urlopen('https://scrollflow.srv1871828.hstgr.cloud/api/health',timeout=20) as resp:
  if not json.load(resp)['storage']['ready']:raise RuntimeError('Storage not ready')
 latency=round(1000*(time.monotonic()-started))
 free=shutil.disk_usage(DATA).free//1048576
 health=subprocess.check_output(['docker','compose','ps','--format','{{.Health}}'],cwd=OPS.parent,text=True,timeout=20).splitlines()
 print('response_ms',latency,'free_mb',free,'services',health)
 if free<4096 or len(health)!=2 or any(s!='healthy' for s in health):raise RuntimeError('ScrollFlow maintenance required')
if __name__=='__main__':{'backup':backup,'monitor':monitor}[sys.argv[1]]()
