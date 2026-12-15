// A short pitched attack gives each note a wooden tap, like a token on the board.
function tap(audio: AudioContext, time: number, pitch: number, duration: number) {
  const tone = audio.createOscillator()
  const envelope = audio.createGain()
  tone.type = 'triangle'
  tone.frequency.setValueAtTime(pitch * 2.8, time)
  tone.frequency.exponentialRampToValueAtTime(pitch, time + 0.009)
  envelope.gain.setValueAtTime(0, time)
  envelope.gain.linearRampToValueAtTime(0.22, time + 0.002)
  envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration)
  tone.connect(envelope).connect(audio.destination)
  tone.start(time)
  tone.stop(time + duration)
}

export function useLudoSounds() {
  const soundOn = ref(true)
  let audio: AudioContext | undefined

  function stop() {
    void audio?.close()
    audio = undefined
  }
  onBeforeUnmount(stop)

  function toggleSound() {
    soundOn.value = !soundOn.value
    if (!soundOn.value) stop()
  }

  // Start only from a player action. Audio restrictions must never block a turn.
  function playSound(effect: 'roll' | 'step') {
    if (!soundOn.value) return
    try {
      audio ??= new AudioContext()
      if (audio.state === 'suspended') void audio.resume().catch(stop)
      const now = audio.currentTime
      if (effect === 'step') {
        tap(audio, now, 265, 0.085)
      } else {
        // Space the notes across the 350 ms tumble, slowing as the die lands.
        const notes = [[0, 392], [0.045, 494], [0.105, 587], [0.18, 784], [0.27, 988]] as const
        for (const [offset, pitch] of notes) tap(audio, now + offset, pitch, 0.14)
      }
    } catch {
      soundOn.value = false
      stop()
    }
  }

  return { soundOn, toggleSound, playSound }
}
