<template>
  <div class="container py-4">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        <div class="d-flex align-items-center gap-2">
          <h1 class="fw-bold text-white fs-4 mb-0">{{ room.name }}</h1>
          <span class="badge bg-dark text-light border border-secondary border-opacity-50 px-2 py-1 small">
            #{{ roomCode }}
          </span>
        </div>
        <p class="text-muted small mb-0 mt-1">{{ room.description }}</p>
      </div>
      <div class="d-flex flex-wrap align-items-center gap-2 flex-grow-1 flex-md-grow-0 justify-content-end">

        <button @click="copyInviteLink" type="button" class="btn btn-secondary-custom btn-sm d-flex align-items-center gap-2 px-3 py-2">
          <i :class="copied ? 'bi bi-check2 text-success' : 'bi bi-share'"></i>
          <span>{{ copied ? 'Copié' : 'Inviter' }}</span>
        </button>
      </div>
    </div>

    <div class="row g-4 align-items-stretch">

      <!-- col lecteur + membres -->
      <div class="col-12 col-lg-8">

        <!-- lecteur -->
        <div ref="playerStageRef" class="room-stage mb-3 position-relative" :class="{ 'controls-hidden': !controlsVisible && isPlaying }" @mousemove="showControls" @click="showControls" @mouseleave="hideControls">

          <div v-if="!currentVideo.videoId" class="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center text-center p-4" style="z-index: 4; background: rgba(15, 17, 21, 0.92);">
            <i class="bi bi-play-btn text-muted fs-1 mb-2"></i>
            <p class="text-muted small mb-0">Aucune vidéo en cours. Collez un lien YouTube ci-dessous pour lancer la lecture.</p>
          </div>

          <div class="yt-clean-viewport" @click="togglePlay">
            <div id="yt-custom-player"></div>

            <!-- Écran cliquable avec bouton central au survol ou en pause -->
            <div class="yt-click-shield" :class="{ 'is-paused': !isPlaying }">
              <button type="button" class="big-play-trigger" aria-label="Lecture ou Pause">
                <i :class="isPlaying ? 'bi bi-pause-fill' : 'bi bi-play-fill ms-1'"></i>
              </button>
            </div>
          </div>

          <div class="custom-player-bar">

            <div ref="timelineRef" class="timeline-track mb-3" @click="seekFromClick">
              <div class="timeline-fill" :style="{ width: `${progressPercent}%` }"></div>
              <div class="timeline-thumb" :style="{ left: `${progressPercent}%` }"></div>
            </div>

            <!-- Boutons -->
            <div class="d-flex align-items-center justify-content-between gap-2">

              <!-- Play/Pause, Volume, Temps -->
              <div class="d-flex align-items-center gap-2">
                <button @click="togglePlay" type="button" class="control-icon-btn" title="Lecture / Pause">
                  <i :class="isPlaying ? 'bi bi-pause-fill fs-5' : 'bi bi-play-fill fs-5'"></i>
                </button>

                <!-- Volume -->
                <div class="d-flex align-items-center gap-1 ms-1">
                  <button @click="toggleMute" type="button" class="control-icon-btn" title="Muet">
                    <i :class="volumeIcon"></i>
                  </button>
                  <input v-model.number="volume" @input="updateVolume" type="range" min="0" max="100" class="volume-slider d-none d-sm-block">
                </div>

                <!-- Temps vidéo -->
                <span class="text-muted small ms-2">
                  {{ formatTime(currentTime) }} <span class="opacity-50">/</span> {{ formatTime(duration) }}
                </span>
              </div>

              <!-- Vitesse (partagée) + Plein écran -->
              <div class="d-flex align-items-center gap-1">
                <select v-model.number="vitesse" @change="changerVitesse" class="form-select form-select-sm py-0" style="width: auto;" title="Vitesse de lecture (pour tout le salon)">
                  <option v-for="v in [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]" :key="v" :value="v">x{{ v }}</option>
                </select>
                <button @click="toggleFullscreen" type="button" class="control-icon-btn" title="Plein écran">
                  <i class="bi bi-fullscreen"></i>
                </button>
              </div>

            </div>
          </div>

        </div>

        <!-- LIEN YOUTUBE -->
        <form @submit.prevent="loadFromUrl" class="d-flex gap-2 mb-2">
          <input v-model="videoUrl" type="text" class="form-control form-control-sm py-2 px-3" placeholder="Coller un lien YouTube...">
          <button type="submit" :disabled="!joined || !videoUrl.trim()" class="btn btn-primary btn-sm px-3 fw-semibold">Lancer</button>
        </form>
        <div v-if="urlError" class="text-danger small mb-3">{{ urlError }}</div>

        <!-- DONNEES VIDÉO EN COURS -->
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-4 mb-4 border-bottom border-secondary border-opacity-25">
          <div>
            <h2 class="fw-bold text-white fs-5 mb-1">{{ currentVideo.title }}</h2>
          </div>
          <span class="badge bg-dark text-muted border border-secondary border-opacity-25 px-3 py-2">
            <i class="bi bi-people me-1"></i> {{ participantCount }} spectateurs
          </span>
        </div>

        <!-- MEMBRES DU SALON -->
        <div>
          <h3 class="fw-bold text-white fs-6 mb-3">Membres connectés</h3>
          <div class="row g-2">
            <div v-for="member in members" :key="member.id" class="col-6 col-sm-4 col-md-3">
              <div class="member-pill d-flex align-items-center gap-2">
                <div class="member-avatar flex-shrink-0">
                  {{ member.name.charAt(0).toUpperCase() }}
                </div>
                <div class="overflow-hidden">
                  <div class="text-white fw-semibold small text-truncate">{{ member.name }}</div>
                  <div class="text-muted" style="font-size: 0.72rem;">{{ member.role }}</div>
                </div>
                <button v-if="estHote && member.socketId !== socket?.id" @click="expulser(member)" type="button" class="btn btn-sm btn-link text-danger p-0 ms-auto" title="Expulser">
                  <i class="bi bi-person-x"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- CHAT -->
      <div class="col-12 col-lg-4">
        <div class="card side-panel d-flex flex-column h-100">
          <div class="px-3 py-3 border-bottom border-secondary border-opacity-25 d-flex align-items-center justify-content-between">
            <span class="fw-bold text-white small">Chat</span>
          </div>

          <!-- messages -->
          <div ref="messagesContainer" class="flex-grow-1 p-3 d-flex flex-column gap-3 overflow-y-auto">
            <div v-for="msg in messages" :key="msg.id" class="d-flex align-items-start gap-2">
              <div class="member-avatar flex-shrink-0" style="width: 30px; height: 30px; font-size: 0.75rem;">
                {{ msg.author.charAt(0).toUpperCase() }}
              </div>
              <div class="flex-grow-1">
                <div class="d-flex align-items-baseline justify-content-between mb-1">
                  <span class="text-white fw-semibold" style="font-size: 0.8rem;">{{ msg.author }}</span>
                  <span class="text-muted" style="font-size: 0.7rem;">{{ msg.time }}</span>
                </div>
                <div class="chat-bubble small">
                  {{ msg.text }}
                </div>
              </div>
            </div>
          </div>

          <div class="p-3 border-top border-secondary border-opacity-25">
            <form @submit.prevent="sendMessage" class="d-flex gap-2">
              <input v-model="newMessage" type="text" class="form-control form-control-sm py-2 px-3" placeholder="Écrire un message...">
              <button type="submit" :disabled="!newMessage.trim()" class="btn btn-primary btn-sm px-3 fw-semibold">
                <i class="bi bi-send-fill"></i>
              </button>
            </form>
          </div>

        </div>
      </div>

    </div>
    <GuestPseudoModal v-model="modalePseudoOuverte" titre="Choisissez votre pseudo" :fermable="false" @success="initialiserSalon" />

    <!-- Pop-up obligatoire pour rejoindre le salon -->
    <div v-if="modaleRejoindreOuverte" class="modal fade show d-block" tabindex="-1" style="top: 64px; height: calc(100vh - 64px); z-index: 1000; background-color: rgba(0, 0, 0, 0.75); backdrop-filter: blur(4px);">
      <div class="modal-dialog modal-dialog-centered" style="max-width: 400px;">
        <div class="modal-content clean-card border-secondary border-opacity-25 p-3 text-center">
          <div class="modal-body">
            <h5 class="fw-bold text-white fs-5 mb-2">{{ room.name }}</h5>
            <p class="text-muted small mb-4">
              Cliquez ci-dessous pour rejoindre le salon et activer la synchronisation vidéo.
            </p>
            <button type="button" class="btn btn-primary fw-semibold w-100 py-2" @click="joinRoom">
              Rejoindre le salon
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import GuestPseudoModal from '@/components/GuestPseudoModal.vue'
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSocket, fermerSocket } from '@/services/socket'
import { api } from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const roomCode = computed(() => route.params.code || 'test')

// États UI
const copied = ref(false)
const newMessage = ref('')
const playerStageRef = ref(null)
const timelineRef = ref(null)
const joined = ref(false)
const videoUrl = ref('')
const urlError = ref('')
const participantCount = ref(0)

// États Lecteur YouTube personnalisé
let ytPlayer = null
let ytReady = false
let progressTimer = null
const isPlaying = ref(false)
const controlsVisible = ref(true)
let controlsTimer = null

const showControls = () => {
  controlsVisible.value = true
  clearTimeout(controlsTimer)
  if (isPlaying.value) {
    controlsTimer = setTimeout(() => {
      controlsVisible.value = false
    }, 2500)
  }
}

const hideControls = () => {
  clearTimeout(controlsTimer)
  if (isPlaying.value) controlsVisible.value = false
}
const isMuted = ref(false)
const volume = ref(80)
const currentTime = ref(0)
const duration = ref(0)

// États synchronisation
let socket = null
let lastState = null
let loadedVideoId = null
let currentRate = 1
let clockOffset = 0
let correctionTimer = null
let resyncTimer = null
let calibrateTimer = null

const room = ref({
  name: 'Salon',
  description: 'Regardez et commentez en direct avec le groupe.'
})

const currentVideo = ref({
  videoId: null,
  title: 'Aucune vidéo en cours',
})

// membres et chat : remplis par les événements du serveur
const members = ref([])
const messages = ref([])
const messagesContainer = ref(null)
const vitesse = ref(1)
let numeroMessage = 0

// l'utilisateur connecté est-il l'hôte du salon ?
const estHote = computed(() => members.value.some((m) => m.estHote && m.utilisateurId === auth.utilisateur?.utilisateur_id))

// Calculs du lecteur
const progressPercent = computed(() => {
  if (!duration.value) return 0
  return Math.min(100, Math.max(0, (currentTime.value / duration.value) * 100))
})

const volumeIcon = computed(() => {
  if (isMuted.value || volume.value === 0) return 'bi bi-volume-mute-fill fs-5'
  if (volume.value < 50) return 'bi bi-volume-down-fill fs-5'
  return 'bi bi-volume-up-fill fs-5'
})

const formatTime = (seconds) => {
  const s = Math.floor(seconds || 0)
  const mins = Math.floor(s / 60)
  const secs = s % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

// Mesure de la latence et du décalage d'horloge avec le serveur
const measureOnce = () => new Promise((resolve) => {
  const t0 = Date.now()
  socket.emit('ping-temps', t0, (reply) => {
    const t1 = Date.now()
    const roundTrip = t1 - t0
    resolve({ roundTrip, offset: reply.heureServeur + roundTrip / 2 - t1 })
  })
})

const calibrate = async () => {
  const samples = []
  for (let i = 0; i < 5; i++) {
    samples.push(await measureOnce())
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  samples.sort((a, b) => a.roundTrip - b.roundTrip)
  clockOffset = samples[0].offset
}

const serverNow = () => Date.now() + clockOffset

const targetPosition = (state) => {
  if (!state.enLecture) return state.position
  return state.position + ((serverNow() - state.heureServeur) / 1000) * (state.vitesse || 1)
}

// Applique l'état reçu du serveur au lecteur
const applyState = (state) => {
  lastState = state
  participantCount.value = state.nbParticipants
  vitesse.value = state.vitesse || 1

  if (!ytReady || !joined.value || !state.videoId) return

  const target = targetPosition(state)

  if (state.videoId !== loadedVideoId) {
    loadedVideoId = state.videoId
    currentVideo.value = { ...currentVideo.value, videoId: state.videoId }
    if (state.enLecture) ytPlayer.loadVideoById(state.videoId, target)
    else ytPlayer.cueVideoById(state.videoId, state.position)
    return
  }

  const drift = ytPlayer.getCurrentTime() - target
  if (Math.abs(drift) > 2.5 || (!state.enLecture && Math.abs(drift) > 0.3)) {
    ytPlayer.seekTo(target, true)
  }

  const playerState = ytPlayer.getPlayerState()
  const playing = playerState === window.YT.PlayerState.PLAYING || playerState === window.YT.PlayerState.BUFFERING
  if (state.enLecture && !playing) ytPlayer.playVideo()
  if (!state.enLecture && playing) ytPlayer.pauseVideo()
}

// Connexion au serveur
const connectSocket = () => {
  socket = getSocket()

  socket.on('etat', applyState)
  socket.on('participants', (count) => { participantCount.value = count })
  socket.on('erreur', (message) => { urlError.value = message })
  socket.on('connect_error', (error) => {
    urlError.value = error.message === 'websocket error' ? 'Impossible de joindre le serveur.' : error.message
  })

  // chat
  socket.on('historique', (liste) => {
    messages.value = liste.map(formaterMessage)
    defilerChat()
  })
  socket.on('nouveauMessage', (message) => {
    messages.value.push(formaterMessage(message))
    defilerChat()
  })

  // membres et vie du salon
  socket.on('membres', (liste) => {
    members.value = liste.map((m) => ({
      id: m.socketId,
      socketId: m.socketId,
      utilisateurId: m.utilisateurId,
      estHote: m.estHote,
      name: m.pseudo,
      role: m.estHote ? 'Hôte' : 'Participant(e)'
    }))
  })
  socket.on('salonRenomme', (nom) => { room.value.name = nom })
  socket.on('expulse', quitterAvecMessage)
  socket.on('salonSupprime', quitterAvecMessage)
  socket.on('connect', () => {
    if (joined.value) enterRoom()
  })
}

const enterRoom = async () => {
  await calibrate()
  socket.emit('rejoindreSalon', roomCode.value)
}

const joinRoom = () => {
  modaleRejoindreOuverte.value = false
  joined.value = true
  enterRoom()
}

// Correction de la dérive, resynchronisation et recalibrage périodiques
const startSync = () => {
  correctionTimer = setInterval(() => {
    if (!lastState || !lastState.enLecture || !ytReady) return
    if (ytPlayer.getPlayerState() !== window.YT.PlayerState.PLAYING) return

    const target = targetPosition(lastState)
    const drift = ytPlayer.getCurrentTime() - target
    const base = lastState.vitesse || 1
    let rate = base

    if (Math.abs(drift) >= 2.5) ytPlayer.seekTo(target, true)
    else if (Math.abs(drift) >= 0.4) rate = Math.min(2, Math.max(0.25, base + (drift < 0 ? 0.25 : -0.25)))

    if (rate !== currentRate) {
      ytPlayer.setPlaybackRate(rate)
      currentRate = rate
    }
  }, 1000)

  resyncTimer = setInterval(() => {
    if (joined.value) socket.emit('demandeEtat')
  }, 5000)

  calibrateTimer = setInterval(() => {
    if (joined.value) calibrate()
  }, 60000)
}

const onVisibilityChange = () => {
  if (!document.hidden && joined.value) socket.emit('demandeEtat')
}

// Initialisation de l'API YouTube IFrame sans contrôles ni titre
const initYouTubeAPI = () => {
  const createPlayer = () => {
    ytPlayer = new window.YT.Player('yt-custom-player', {
      playerVars: { controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, rel: 0, playsinline: 1 },
      events: {
        onReady: (event) => {
          ytReady = true
          event.target.setVolume(volume.value)
          startProgressLoop()
          if (lastState) applyState(lastState)
        },
        onStateChange: (event) => {
          isPlaying.value = event.data === window.YT.PlayerState.PLAYING
          if (event.data === window.YT.PlayerState.PLAYING) {
            duration.value = ytPlayer.getDuration() || duration.value
            const title = ytPlayer.getVideoData?.().title
            if (title) currentVideo.value = { ...currentVideo.value, title }
          }
        },
        onError: () => {
          urlError.value = 'Cette vidéo ne peut pas être lue ici.'
        }
      }
    })
  }

  if (window.YT && window.YT.Player) {
    createPlayer()
  } else {
    const tag = document.createElement('script')
    tag.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(tag)
    window.onYouTubeIframeAPIReady = createPlayer
  }
}

const startProgressLoop = () => {
  clearInterval(progressTimer)
  progressTimer = setInterval(() => {
    if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
      currentTime.value = ytPlayer.getCurrentTime() || 0
      const d = ytPlayer.getDuration()
      if (d) duration.value = d
    }
  }, 250)
}

// Contrôles partagés : on prévient le serveur, qui renvoie l'état à tout le salon
const togglePlay = () => {
  if (!ytPlayer || !joined.value) return
  if (!socket?.connected) {
    if (isPlaying.value) ytPlayer.pauseVideo()
    else ytPlayer.playVideo()
    return
  }
  socket.emit('controlerLecteur', isPlaying.value ? 'pause' : 'play', ytPlayer.getCurrentTime())
}

const seekFromClick = (event) => {
  if (!ytPlayer || !joined.value || !timelineRef.value || !duration.value) return
  const rect = timelineRef.value.getBoundingClientRect()
  const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  const targetTime = ratio * duration.value
  if (socket?.connected) socket.emit('controlerLecteur', 'seek', targetTime)
  else ytPlayer.seekTo(targetTime, true)
  currentTime.value = targetTime
}

const loadFromUrl = () => {
  const url = videoUrl.value.trim()
  if (!url || !joined.value) return
  urlError.value = ''
  socket.emit('chargerVideo', url)
  videoUrl.value = ''
}

// Contrôles locaux : propres à chaque personne
const toggleMute = () => {
  if (!ytPlayer) return
  if (isMuted.value) {
    ytPlayer.unMute()
    isMuted.value = false
  } else {
    ytPlayer.mute()
    isMuted.value = true
  }
}

const updateVolume = () => {
  if (!ytPlayer) return
  ytPlayer.setVolume(volume.value)
  if (volume.value > 0 && isMuted.value) {
    ytPlayer.unMute()
    isMuted.value = false
  }
}

const toggleFullscreen = () => {
  if (!playerStageRef.value) return
  if (!document.fullscreenElement) {
    playerStageRef.value.requestFullscreen?.()
  } else {
    document.exitFullscreen?.()
  }
}

// --- Chat ---
const formaterMessage = (m) => ({
  id: ++numeroMessage,
  author: m.auteurPseudo,
  text: m.contenu, // affiché avec {{ }} : Vue échappe le HTML (pas de XSS)
  time: new Date(m.dateEnvoi).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
})

const defilerChat = async () => {
  await nextTick()
  if (messagesContainer.value) messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
}

const sendMessage = () => {
  const texte = newMessage.value.trim()
  if (!texte || !joined.value) return
  socket.emit('envoyerMessage', texte)
  newMessage.value = ''
}

// --- Gestion du salon ---
const expulser = (member) => {
  if (window.confirm(`Expulser ${member.name} du salon ?`)) socket.emit('expulser', member.socketId)
}

const changerVitesse = () => {
  if (!ytPlayer || !joined.value) return
  socket.emit('changerVitesse', vitesse.value, ytPlayer.getCurrentTime())
}

// expulsé ou salon supprimé : on prévient puis on retourne à l'accueil
const quitterAvecMessage = (message) => {
  window.alert(message)
  router.push('/accueil')
}

// un visiteur sans compte devient invité pour pouvoir se connecter au salon
const modalePseudoOuverte = ref(false)
const modaleRejoindreOuverte = ref(false)

const initialiserSalon = async () => {
  try {
    const salon = await api('GET', `/salons/${roomCode.value}`)
    room.value.name = salon.nom
    connectSocket()
    startSync()
    document.addEventListener('visibilitychange', onVisibilityChange)
    if (!joined.value) modaleRejoindreOuverte.value = true
  } catch (e) {
    urlError.value = e.status === 404 ? "Ce salon n'existe pas." : e.message
  }
}

onMounted(() => {
  initYouTubeAPI()

  if (!auth.estConnecte) {
    modalePseudoOuverte.value = true
  } else {
    initialiserSalon()
  }
})

const copyInviteLink = () => {
  navigator.clipboard?.writeText(window.location.href)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}

onBeforeUnmount(() => {
  clearInterval(progressTimer)
  clearInterval(correctionTimer)
  clearInterval(resyncTimer)
  clearInterval(calibrateTimer)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  socket?.emit('quitterSalon')
  fermerSocket()
  ytPlayer?.destroy()
})
</script>