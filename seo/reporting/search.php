<?php
declare(strict_types=1);
const HOME='https://mindmacher.com/3da/';
function post(string $url,string $body,array $headers): array {
    $ch=curl_init($url);
    curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>$body,CURLOPT_HTTPHEADER=>$headers,
        CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>8,CURLOPT_TIMEOUT=>30]);
    $raw=curl_exec($ch);
    $status=curl_getinfo($ch,CURLINFO_RESPONSE_CODE);
    if ($status!==200 || $raw===false) throw new RuntimeException("Google HTTP $status. Prior data retained.");
    return json_decode($raw,true,32,JSON_THROW_ON_ERROR);
}
function google(?callable $request = null): Closure {
    $request ??= 'post';
    $credentials=[];
    foreach (['client_id','client_secret','refresh_token'] as $name) {
        $credentials[$name]=getenv('GSC_'.strtoupper($name)) ?: throw new RuntimeException("Missing $name");
    }
    $property=getenv('GSC_PROPERTY') ?: HOME;
    if (!in_array($property,[HOME,'https://mindmacher.com/','sc-domain:mindmacher.com'],true))
        throw new RuntimeException('Unexpected Search Console property');
    $token=$request('https://oauth2.googleapis.com/token',http_build_query($credentials+['grant_type'=>'refresh_token']),
        ['Content-Type: application/x-www-form-urlencoded'])['access_token']??throw new RuntimeException('No access token');
    $url='https://www.googleapis.com/webmasters/v3/sites/'.rawurlencode($property).'/searchAnalytics/query';
    return fn($payload)=>$request($url,json_encode($payload,JSON_THROW_ON_ERROR),
        ['Content-Type: application/json','Authorization: Bearer '.$token]);
}
function payload(string $start,string $end,array $dimensions):array {
    return ['startDate'=>$start,'endDate'=>$end,'dimensions'=>$dimensions,'type'=>'web',
        'dataState'=>'final','rowLimit'=>25000,'aggregationType'=>'byPage',
        'dimensionFilterGroups'=>[['filters'=>[['dimension'=>'page','operator'=>'includingRegex',
            'expression'=>'^https://mindmacher[.]com/3da/']]]]];
}
