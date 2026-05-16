$port = 8080
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
$logFile = "server_log.txt"
"Server started at http://localhost:$port/" | Out-File $logFile -Encoding UTF8

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $path = $request.Url.LocalPath
        "Request: $path" | Out-File $logFile -Append -Encoding UTF8
        
        if ($path -eq "/") { $path = "/index.html" }
        
        $cleanPath = $path.TrimStart("/")
        $localPath = [System.IO.Path]::Combine((Get-Location).Path, $cleanPath.Replace("/", [System.IO.Path]::DirectorySeparatorChar))
        
        "Local Path: $localPath" | Out-File $logFile -Append -Encoding UTF8

        if (Test-Path $localPath -PathType Leaf) {
            $extension = [System.IO.Path]::GetExtension($localPath).ToLower()
            $contentType = switch ($extension) {
                ".html" { "text/html" }
                ".css"  { "text/css" }
                ".js"   { "application/javascript" }
                ".jpg"  { "image/jpeg" }
                ".jpeg" { "image/jpeg" }
                ".png"  { "image/png" }
                default { "application/octet-stream" }
            }
            
            $response.ContentType = $contentType
            $bytes = [System.IO.File]::ReadAllBytes($localPath)
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
            "Served: $localPath ($contentType)" | Out-File $logFile -Append -Encoding UTF8
        } else {
            $response.StatusCode = 404
            $message = "404 Not Found: $path (mapped to $localPath)"
            $bytes = [System.Text.Encoding]::UTF8.GetBytes($message)
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
            "404: $localPath" | Out-File $logFile -Append -Encoding UTF8
        }
    } catch {
        "Error: $_" | Out-File $logFile -Append -Encoding UTF8
    } finally {
        if ($response) { $response.Close() }
    }
}
