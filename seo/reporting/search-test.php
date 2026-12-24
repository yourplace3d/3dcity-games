<?php
declare(strict_types=1);
require __DIR__.'/search.php';
function check(bool $ok):void { if (!$ok) throw new RuntimeException('Unexpected Search Console request'); }
foreach (['CLIENT_ID','CLIENT_SECRET','REFRESH_TOKEN'] as $name) putenv("GSC_$name=test");
foreach ([HOME,'https://mindmacher.com/','sc-domain:mindmacher.com'] as $property) {
    putenv("GSC_PROPERTY=$property");
    $calls=0;
    $query=google(function($url,$body,$headers) use ($property,&$calls) {
        $calls++;
        if ($calls===1) {
            check($url==='https://oauth2.googleapis.com/token');
            parse_str($body,$params);
            check($params['grant_type']==='refresh_token' && $params['client_secret']==='test');
            return ['access_token'=>'mock'];
        }
        check($url==='https://www.googleapis.com/webmasters/v3/sites/'.rawurlencode($property).'/searchAnalytics/query');
        check(in_array('Authorization: Bearer mock',$headers,true));
        $p=json_decode($body,true,16,JSON_THROW_ON_ERROR);
        check($p['dimensions']===($calls===2?['date','page']:['page','query']));
        check($p['dataState']==='final' && $p['aggregationType']==='byPage' && $p['rowLimit']===25000);
        $filter=$p['dimensionFilterGroups'][0]['filters'][0];
        check($filter['operator']==='includingRegex' && $filter['dimension']==='page');
        $pattern='~'.$filter['expression'].'~';
        check(preg_match($pattern,HOME.'en/london/')===1 && preg_match($pattern,'https://mindmacher.com/3DA/')===0);
        return ['rows'=>[]];
    });
    foreach ([['date','page'],['page','query']] as $dims) $query(payload('2026-01-01','2026-01-07',$dims));
    check($calls===3);
}
echo "PASS: three property variants, OAuth refresh and two Search Analytics requests each (mock)\n";
