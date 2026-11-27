import { rng } from '../random';
import type { ZoneId } from '../types';
import { toast } from './selection';
import { state } from './state';

// Small, gain-limited synthesized voices. All notes, envelopes and noise are generated here.
let audioContext: AudioContext | undefined;
let audioMaster: GainNode;
let audioNoise: AudioBuffer;
let nextNote=0, tuneStep=0, tuneZone: ZoneId | undefined;
type Wave = OscillatorType | 'noise';
type Note = [start: number,end: number,duration: number,volume: number,shape: Wave,cutoff?: number,offset?: number];
const cues={
  cobble:[[92,61,.045,.027,'noise',1050]],
  wood:[[154,74,.063,.032,'triangle'],[100,82,.03,.016,'noise',600]],
  stone:[[103,52,.054,.034,'noise',740],[91,65,.055,.015,'triangle']],
  sword:[[280,92,.115,.039,'noise',1620]],
  bow:[[335,82,.16,.062,'triangle'],[1200,590,.046,.02,'noise',1400]],
  hit:[[128,51,.105,.065,'triangle'],[280,120,.075,.036,'noise',1040]],
  miss:[[480,180,.08,.023,'noise',890]],
  doorOpen:[[139,205,.24,.039,'triangle'],[300,118,.25,.028,'noise',395]],
  doorClose:[[183,103,.16,.035,'triangle'],[110,71,.08,.047,'noise',680,.12]],
  unlock:[[620,390,.07,.043,'triangle'],[890,710,.11,.035,'sine',0,.065]],
  lever:[[169,62,.1,.066,'triangle'],[308,72,.5,.075,'noise',320,.08]],
  coin:[[1120,960,.13,.041,'sine'],[1560,1430,.14,.027,'sine',0,.065]],
  item:[[485,634,.09,.042,'triangle'],[740,740,.09,.028,'sine',0,.06]],
  bread:[[440,200,.07,.045,'noise',1100],[320,90,.07,.03,'noise',750,.068]],
  potion:[[260,490,.078,.04,'sine'],[175,295,.125,.044,'sine',0,.081]],
  flame:[[670,280,.13,.046,'noise',980]],
  spell:[[392,392,.26,.041,'sine'],[587,587,.23,.035,'triangle',0,.06],[784,784,.26,.025,'sine',0,.135]],
  fire:[[410,135,.31,.085,'noise',915],[217,82,.22,.044,'triangle']],
  burst:[[150,43,.19,.11,'triangle'],[800,220,.27,.098,'noise',590]],
  heal:[[523,523,.24,.032,'sine',0,.07],[659,659,.27,.032,'sine',0,.14],[1047,1047,.35,.03,'sine',0,.21]],
  level:[[392,392,.15,.057,'triangle'],[523,523,.15,.055,'triangle',0,.115],
    [659,659,.17,.054,'triangle',0,.23],[784,784,.39,.049,'triangle',0,.345]]
} satisfies Record<string,Note[]>;
export function unlockAudio(){
  const Audio=window.AudioContext;
  if(!Audio) return;
  if(!audioContext){
    audioContext=new Audio();
    audioMaster=audioContext.createGain();
    audioMaster.gain.value=state.muted?0:.67;
    audioMaster.connect(audioContext.destination);
    audioNoise=audioContext.createBuffer(1,audioContext.sampleRate,audioContext.sampleRate);
    const data=audioNoise.getChannelData(0);
    const random=rng(842);
    for(let i=0;i<data.length;i++) data[i]=random()*2-1;
  }
  if(audioContext.state==='suspended') audioContext.resume().catch(()=>{});
}
function voice(at: number, start: number, end: number, duration: number, volume: number, shape: Wave='triangle', cutoff=0, offset=0){
  at+=offset;
  const ctx=audioContext;
  if(!ctx) return;
  const gain=ctx.createGain();
  let source: AudioScheduledSourceNode;
  let samples: AudioBufferSourceNode | undefined;
  let filter: BiquadFilterNode | undefined;
  if(shape==='noise'){
    samples=ctx.createBufferSource();
    samples.buffer=audioNoise;
    filter=ctx.createBiquadFilter();
    source=samples;
    filter.type='lowpass';
    filter.frequency.setValueAtTime(cutoff,at);
    filter.frequency.exponentialRampToValueAtTime(Math.max(90,cutoff*end/start),at+duration);
    source.connect(filter).connect(gain);
  }else{
    const oscillator=ctx.createOscillator();
    oscillator.type=shape;
    oscillator.frequency.setValueAtTime(start,at);
    oscillator.frequency.exponentialRampToValueAtTime(end,at+duration);
    oscillator.connect(gain);
    source=oscillator;
  }
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(volume,at+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  gain.connect(audioMaster);
  if(samples) samples.start(at,waveOffset(at));
  else source.start(at);
  source.stop(at+duration+.015);
  source.onended=()=>{source.disconnect();filter?.disconnect();gain.disconnect();};
}
function waveOffset(at: number){return at%.28;}
export function sound(name: keyof typeof cues){
  if(!audioContext||state.muted) return;
  const notes: Note[]=cues[name];
  for(const note of notes) voice(audioContext.currentTime,...note);
}
export function syncSound(){
  if(!audioContext) return;
  audioMaster.gain.setTargetAtTime(state.muted?0:.67,audioContext.currentTime,.016);
  nextNote=0;
}
export function toggleSound(){
  state.muted=!state.muted;
  syncSound();
  toast(state.muted?'Sound muted.':'Sound restored.',state.player);
}
const melodies={
  court:[55,62,67,71,57,64,69,72,53,60,65,69,55,62,67,62,52,59,64,67,53,60,65,64,50,57,62,65,55,62,67,null],
  briarwood:[50,57,62,null,48,55,60,64,46,53,57,null,50,57,65,62],
  thornwatch:[57,64,69,72,55,62,67,71,53,60,65,69,55,62,67,null],
  crypt:[45,52,57,60,43,50,55,null,41,48,53,57,45,52,57,null,38,45,50,53,40,47,52,55,41,48,53,52,45,52,60,null]
};
export function updateSound(){
  if(audioContext?.state!=='running'||state.muted) return;
  const t=audioContext.currentTime;
  if(tuneZone!==state.zone){tuneZone=state.zone;tuneStep=0;nextNote=t+.1;}
  if(t<nextNote) return;
  const notes=melodies[state.zone], note=notes[tuneStep++%notes.length];
  const duration=tuneStep%4===1?.67:.47;
  if(note!==null){
    const hz=440*2**((note-69)/12);
    voice(t,hz,hz,duration,.027,'triangle');
    voice(t,hz*2,hz*1.995,.15,.007,'sine');
  }
  nextNote=t+(tuneZone==='crypt'?.58:.45);
}
