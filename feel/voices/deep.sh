# deep.sh in out semitones(negative) : a bigger, older body: lower pitch and throat, same length, a little grit, more chest
r=$(python3 -c "print(2**($3/12))"); t=$(python3 -c "print(2**(-($3)/12))")
ffmpeg -y -v error -i "$1" -af "aresample=44100,asetrate=44100*$r,aresample=44100,atempo=$t,highpass=f=45,bass=g=4:f=110,equalizer=f=350:t=q:w=1:g=-2,equalizer=f=2600:t=q:w=1:g=2,volume=2dB,asoftclip=type=tanh:param=1.1,loudnorm=I=-17:TP=-1.5:LRA=11" -ar 44100 -b:a 160k ${4} "$2"
