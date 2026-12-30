param([string]$ModelRoot="D:/Crawlix-LocalAI")
$ErrorActionPreference="Stop"
Set-Location $PSScriptRoot
$env:SCROLLFLOW_AI_KEY=[guid]::NewGuid().ToString("N")
$model=Start-Process "$ModelRoot/bin/llama-server.exe" -ArgumentList "-m `"$ModelRoot/models/Qwen3-4B-Instruct-2507-Q4_K_M.gguf`" --host 127.0.0.1 --port 18479 -c 8192 -np 1 --api-key $env:SCROLLFLOW_AI_KEY" -WindowStyle Hidden -RedirectStandardError "$env:TEMP/sf-ai.log" -PassThru
try {
  for($i=0;$i -lt 90;$i++){
    if($model.HasExited){throw "Model failed. See sf-ai.log in TEMP"}
    try {Invoke-RestMethod http://127.0.0.1:18479/health -Headers @{Authorization="Bearer $env:SCROLLFLOW_AI_KEY"} | Out-Null; break} catch {Start-Sleep 1}
  }
  if($i -eq 90){throw "Model timed out"}
  node node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3141
} finally {if(!$model.HasExited){$model.Kill()}}
