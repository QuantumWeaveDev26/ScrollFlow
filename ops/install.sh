#!/bin/sh
set -eu
cd /docker/scrollflow/ops
for task in backup monitor; do
  schedule="OnCalendar=*-*-* 02:20:00 UTC"
  if [ "$task" = monitor ]; then schedule="OnBootSec=3min
OnUnitActiveSec=5min"; fi
  cat > "/etc/systemd/system/scrollflow-$task.service" <<UNIT
[Unit]
Description=ScrollFlow $task
After=docker.service network-online.target
[Service]
Type=oneshot
UMask=0077
Nice=10
ExecStart=/usr/bin/python3 /docker/scrollflow/ops/maintain.py $task
UNIT
  cat > "/etc/systemd/system/scrollflow-$task.timer" <<UNIT
[Unit]
Description=Schedule ScrollFlow $task
[Timer]
$schedule
Persistent=true
[Install]
WantedBy=timers.target
UNIT
done
systemctl daemon-reload
systemctl enable --now scrollflow-backup.timer scrollflow-monitor.timer
systemctl start scrollflow-backup.service scrollflow-monitor.service
systemctl list-timers 'scrollflow-*' --no-pager
