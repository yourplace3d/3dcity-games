<?php
declare(strict_types=1);
// This is the only public PHP file. Configuration and counters live outside public_html.
ini_set('display_errors','0');
header('Cache-Control: no-store');
function stop(int $status): never { http_response_code($status); exit; }
try {
    $dir = getenv('THREEDA_PRIVATE');
    if (!$dir || !is_file($dir.'/enabled') || !is_file($dir.'/pages.json')) stop(404);
    $origin = 'https://mindmacher.com';
    if (PHP_SAPI === 'cli-server') $origin = 'http://127.0.0.1:3086';
    if (($_SERVER['HTTP_ORIGIN'] ?? '') !== $origin ||
        ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin') stop(403);
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') stop(405);
    if (($_SERVER['CONTENT_TYPE'] ?? '') !== 'application/json') stop(415);
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 160) stop(413);
    $raw = file_get_contents('php://input',false,null,0,161);
    if (strlen($raw)>160) stop(413);
    $data = json_decode($raw,true,3);
    $pages = json_decode(file_get_contents($dir.'/pages.json'),true,8,JSON_THROW_ON_ERROR);
    if (!is_array($data) || count($data)!==3 ||
        !in_array($data['page']??null,$pages,true) ||
        !in_array($data['event']??null,['view','launch','start'],true) ||
        !in_array($data['source']??null,['google','other','unknown'],true)) stop(400);
    if (!is_file($dir.'/metrics.sqlite')) stop(503);
    $db = new PDO('sqlite:'.$dir.'/metrics.sqlite',null,null,[PDO::ATTR_TIMEOUT=>1]);
    // Bound a burst per page, event and source without identifying individual visitors.
    $stmt=$db->prepare('INSERT INTO events(day,page,source,event,minute,n,burst) VALUES(?,?,?,?,?,1,1)
        ON CONFLICT(day,page,source,event) DO UPDATE SET n=n+1,minute=excluded.minute,
        burst=CASE WHEN minute=excluded.minute THEN burst+1 ELSE 1 END
        WHERE minute<>excluded.minute OR burst<120');
    $stmt->execute([(new DateTimeImmutable('now',new DateTimeZone('America/Los_Angeles')))->format('Y-m-d'),
        $data['page'],$data['source'],$data['event'],intdiv(time(),60)]);
    stop($stmt->rowCount()?204:429);
} catch (Throwable $e) { stop(503); }
