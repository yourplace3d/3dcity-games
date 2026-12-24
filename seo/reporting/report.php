<?php
declare(strict_types=1);
// CLI only. Keep outside public_html along with its database and OAuth settings.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
umask(0077);
$dir=getenv('THREEDA_PRIVATE');
if (!$dir || !is_dir($dir)) throw new RuntimeException('Set THREEDA_PRIVATE to an existing private directory');
$pages=json_decode(file_get_contents($dir.'/pages.json'),true,8,JSON_THROW_ON_ERROR);
$db=new PDO('sqlite:'.$dir.'/metrics.sqlite',null,null,[PDO::ATTR_TIMEOUT=>5]);
$db->exec('CREATE TABLE IF NOT EXISTS events(day TEXT,page TEXT,source TEXT,event TEXT,minute INTEGER,n INTEGER,burst INTEGER,PRIMARY KEY(day,page,source,event));
CREATE TABLE IF NOT EXISTS search(day TEXT,page TEXT,clicks INTEGER,impressions INTEGER,position REAL,PRIMARY KEY(day,page));
CREATE TABLE IF NOT EXISTS imports(day TEXT PRIMARY KEY, fetched TEXT)');
$action=$argv[1]??'';
if ($action==='init') exit;
date_default_timezone_set('America/Los_Angeles');
$end=$argv[2]??date('Y-m-d',strtotime('-4 days'));
$days=filter_var($argv[3]??7,FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>90]]);
if (!$days || !preg_match('/^\d{4}-\d{2}-\d{2}$/D',$end) || date('Y-m-d',strtotime($end)?:0)!==$end)
    throw new InvalidArgumentException('Use YYYY-MM-DD and 1 to 90 days');
$start=date('Y-m-d',strtotime("$end -".($days-1)." days"));
require __DIR__.'/search.php';
if ($action==='queries') {
    // Separate from page totals. Anonymous queries are omitted by Google.
    $result=google()(payload($start,$end,['page','query']));
    if (count($result['rows']??[])>=25000) throw new RuntimeException('Request a shorter query window');
    fputcsv(STDOUT,['city','language','query','clicks','impressions','position'],',','"','');
    foreach ($result['rows']??[] as $r) {
        [$url,$q]=$r['keys'];
        $path=rtrim(substr($url,strlen(HOME)),'/');
        if (!in_array($path,$pages,true)) continue;
        [$lang,$city]=explode('/',$path);
        if (preg_match('/^\s*[=+@-]/u',$q)) $q="'".$q;
        fputcsv(STDOUT,[$city,$lang,$q,$r['clicks'],$r['impressions'],$r['position']],',','"','');
    }
    exit;
}
if ($action==='sync' || $action==='fixture') {
    $result=$action==='fixture'?json_decode(file_get_contents('php://stdin'),true,32,JSON_THROW_ON_ERROR)
        :google()(payload($start,$end,['date','page']));
    $rows=$result['rows']??[];
    if (!$rows || count($rows)>=25000) throw new RuntimeException('Empty or truncated result. Retain prior data and check a shorter period.');
    $daysSeen=[];
    $db->beginTransaction();
    $put=$db->prepare('INSERT INTO search VALUES(?,?,?,?,?)');
    foreach ($rows as $r) {
        [$day,$url]=$r['keys'];
        if (!is_string($url) || !is_string($day) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D',$day) ||
            date('Y-m-d',strtotime($day)?:0)!==$day || !str_starts_with($url,HOME) || $day<$start || $day>$end ||
            !is_numeric($r['clicks']??null) || !is_numeric($r['impressions']??null) || !is_numeric($r['position']??null) ||
            $r['clicks']<0 || $r['impressions']<$r['clicks'] || $r['position']<1) throw new RuntimeException('Invalid Search Console row');
        if (!isset($daysSeen[$day])) {
            $db->prepare('DELETE FROM search WHERE day=?')->execute([$day]);
            $db->prepare('INSERT OR REPLACE INTO imports VALUES(?,?)')->execute([$day,gmdate('c')]);
            $daysSeen[$day]=true;
        }
        $page=substr($url,strlen(HOME),-1);
        if (in_array($page,$pages,true) && $url===HOME.$page.'/') $put->execute([$day,$page,$r['clicks'],$r['impressions'],$r['position']]);
    }
    $db->commit();
    echo count($daysSeen)." days refreshed\n";
    exit;
}
if ($action!=='report') throw new InvalidArgumentException('Use init, sync, report or queries');
function select(PDO $db,string $sql,string $from,string $to):array {
    $s=$db->prepare($sql);
    $s->execute([$from,$to]);
    return $s->fetchAll(PDO::FETCH_ASSOC);
}
$coverage=count(select($db,'SELECT day FROM imports WHERE day BETWEEN ? AND ?',$start,$end));
$summary=array_fill_keys($pages,[]);
foreach (select($db,'SELECT page,sum(clicks) clicks,sum(impressions) impressions,
    round(sum(position*impressions)/sum(impressions),2) position FROM search WHERE day BETWEEN ? AND ? GROUP BY page',$start,$end) as $r)
    $summary[$r['page']]=$r;
foreach (select($db,'SELECT page,event,sum(n) n,sum(CASE WHEN source=\'google\' THEN n ELSE 0 END) g
    FROM events WHERE day BETWEEN ? AND ? GROUP BY page,event',$start,$end) as $r) {
    $summary[$r['page']][$r['event']]=$r['n'];
    $summary[$r['page']]['google_'.$r['event']]=$r['g'];
}
$ratio=fn($n,$d)=>$d?round(100*($n??0)/$d,2):null;
fputcsv(STDOUT,['from','to','gsc_days','page','impressions','clicks','ctr_pct','position','views','launches','starts','start_per_launch_pct','google_views','google_launches','google_starts'],',','"','');
foreach ($summary as $page=>$r)
    fputcsv(STDOUT,[$start,$end,$coverage,$page,$r['impressions']??null,$r['clicks']??null,
        $ratio($r['clicks']??null,$r['impressions']??null),$r['position']??null,
        $r['view']??0,$r['launch']??0,$r['start']??0,$ratio($r['start']??null,$r['launch']??null),
        $r['google_view']??0,$r['google_launch']??0,$r['google_start']??0],',','"','');
