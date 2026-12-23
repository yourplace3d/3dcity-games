set -eu
out=../surface/keys
cp frames/20.jpg $out/poster.jpg
ffmpeg -hide_banner -loglevel error -y -framerate 24 -start_number 0 -i frames/%d.jpg -i keys.wav -vf 'scale=1280:720:out_color_matrix=bt709:out_range=tv,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset fast -crf 16 -profile:v high -level 3.1 -g 24 -maxrate 9M -bufsize 12M -movflags +faststart -af volume=-3dB -c:a aac -b:a 160k $out/The-Keys.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,pix_fmt -of compact $out/The-Keys.mp4
