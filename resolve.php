<?php
// resolve.php: follows a w.wiki short link on the server and returns its destination as JSON.
// Browsers cannot do this themselves because w.wiki sends no CORS headers.
// Example: resolve.php?url=https://w.wiki/DFP6  (a bare code such as DFP6 also works)

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// Prints the JSON reply and stops the script
function reply(array $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

// Only w.wiki codes are accepted, so this cannot be used as an open proxy
$input = trim($_GET['url'] ?? $_GET['code'] ?? '');
if (!preg_match('~^(?:https?://w\.wiki/)?([A-Za-z0-9$_-]{1,20})$~', $input, $m)) {
    reply(['ok' => false, 'error' => 'Not a valid w.wiki short link'], 400);
}
$short = 'https://w.wiki/' . $m[1];

// Asks w.wiki once and returns the Location header (first redirect hop only)
function firstRedirect(string $short, bool $headOnly): ?string {
    $ch = curl_init($short);
    curl_setopt_array($ch, [
        CURLOPT_FOLLOWLOCATION => false,   // read the redirect, never follow it
        CURLOPT_RETURNTRANSFER => true,    // return the response instead of printing it
        CURLOPT_HEADER         => true,    // include response headers in the result
        CURLOPT_NOBODY         => $headOnly, // HEAD request when true
        CURLOPT_TIMEOUT        => 8,
        CURLOPT_CONNECTTIMEOUT => 5,
        // Wikimedia asks tools to identify themselves in the user agent
        CURLOPT_USERAGENT      => 'linkvalidator/1.0 (https://linkvalidator.toolforge.org; User:Suyash.dwivedi)',
    ]);
    $raw  = curl_exec($ch);
    $size = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    curl_close($ch);
    if ($raw === false) return null;

    // Pull the Location header out of the raw headers
    $headers = substr($raw, 0, $size);
    return preg_match('/^location:\s*(\S+)/im', $headers, $h) ? $h[1] : null;
}

// Try a cheap HEAD request first, then a normal GET in case HEAD is not answered
$target = firstRedirect($short, true) ?? firstRedirect($short, false);

if (!$target || !preg_match('~^https?://~i', $target)) {
    reply(['ok' => false, 'error' => 'Short link not found or could not be resolved'], 404);
}
reply(['ok' => true, 'short' => $short, 'url' => $target]);
