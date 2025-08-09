window.addEventListener("DOMContentLoaded", () => {
  const moods = ["Happy", "Relaxed", "Sad", "Party", "Workout", "Chill", "Focus", "Dance", "Sleep", "Romantic"];

  const moodSearchTerms = {
    Happy: ["upbeat pop", "happy pop", "joyful", "positive vibes"],
    Relaxed: ["ambient", "chillout", "relaxing", "calm", "meditation"],
    Sad: ["sad songs", "emotional", "ballads", "heartbreak"],
    Party: ["party hits", "dance", "club", "festive", "celebration"],
    Workout: ["workout", "high energy", "motivational", "gym", "exercise"],
    Chill: ["chill", "lo-fi", "mellow", "laid back", "easy listening"],
    Focus: ["focus", "concentration", "study", "instrumental", "classical"],
    Dance: ["dance", "electronic", "house", "techno", "EDM"],
    Sleep: ["sleep", "ambient", "white noise", "relaxing", "calm"],
    Romantic: [
      "romantic R&B", "love songs", "romantic ballads", "slow dance",
      "date night playlist", "love pop", "soft love songs", "romance music"
    ]
  };

  const moodCounts = Object.fromEntries(moods.map(mood => [mood, 0]));

  const moodKeywords = {
    Happy: ["happy", "joy", "excited", "glad", "great", "cheerful", "delighted", "ecstatic"],
    Relaxed: ["calm", "peaceful", "chill", "relaxed", "quiet", "soft", "rest", "zen"],
    Sad: ["sad", "lonely", "blue", "tired", "depressed", "cry", "unhappy", "alone"],
    Party: ["party", "celebrate", "club", "festive", "fun", "turn up", "hyper"],
    Workout: ["workout", "exercise", "gym", "run", "training", "active"],
    Chill: ["chill", "laid back", "easy", "smooth", "cool"],
    Focus: ["focus", "study", "concentrate", "work", "productivity", "reading"],
    Dance: ["dance", "dancing", "groove", "move", "rhythm", "beat"],
    Sleep: ["sleep", "sleepy", "bedtime", "nap", "rest", "dream"],
    Romantic: ["love", "romantic", "romance", "date", "heart", 
      "affection", "couple", "sweet", "kiss", "feelings", "passion",
      "relationship"]
  };

  const moodButtonContainer = document.getElementById("mood-buttons");
  const moodSelector = document.getElementById("mood-selector");

  moods.forEach(mood => {
    const button = document.createElement("button");
    button.textContent = mood;
    button.onclick = () => displayPlaceholderPlaylist(mood);
    moodButtonContainer.appendChild(button);
  });

  function detectMoodFromText(text) {
    const lowerText = text.toLowerCase();
    for (const mood in moodKeywords) {
      if (moodKeywords[mood].some(word => lowerText.includes(word))) {
        return mood;
      }
    }
    return "Relaxed";
  }

  function analyzeMood() {
    const userInput = document.getElementById("moodInput").value;
    if (!userInput.trim()) {
      alert("Please describe your mood!");
      return;
    }
    const mood = detectMoodFromText(userInput);
    displayPlaceholderPlaylist(mood);
  }

  async function fetchSongs(searchTerm, limit = 20) {
    try {
      const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&entity=song&limit=${limit}`);
      const data = await response.json();
      return data.results || [];
    } catch (error) {
      console.error("Error fetching songs:", error);
      return [];
    }
  }

  async function displayPlaceholderPlaylist(mood) {
    localStorage.setItem("lastMood", mood);
    moodCounts[mood]++;
    updateMoodChart();

    moodSelector.innerHTML = `
      <div class="playlist-header">
        <p>A playlist that perfectly matches your mood</p>
        <h2>${mood} Playlist</h2>
      </div>
      <div class="playlist-content">
        <table>
          <tr>
            <th>Track</th>
            <th>Artist</th>
            <th>Preview</th>
          </tr>
        </table>
        <ul></ul>
      </div>
    `;

    const table = moodSelector.querySelector("table");
    const playlist = moodSelector.querySelector("ul");

    const terms = moodSearchTerms[mood];
    const seen = new Set();
    const allSongs = [];

    for (const term of terms) {
      if (allSongs.length >= 20) break;
      const songs = await fetchSongs(term, 10);
      for (const song of songs) {
        const id = `${song.trackName}-${song.artistName}`;
        if (!seen.has(id)) {
          seen.add(id);
          allSongs.push(song);
          if (allSongs.length >= 20) break;
        }
      }
    }

    allSongs.slice(0, 20).forEach(song => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${song.trackName}</td>
        <td>${song.artistName}</td>
        <td><audio controls src="${song.previewUrl}"></audio></td>
      `;
      table.appendChild(row);

      const songItem = document.createElement("li");
      const card = document.createElement("div");
      card.className = "song-card";
      const artworkUrl = song.artworkUrl100.replace('100x100bb', '300x300bb');
      card.innerHTML = `
        <div class="album-art" style="background-image: url('${artworkUrl}');"></div>
        <h3>${song.trackName}</h3>
        <p>${song.artistName}</p>
        <audio controls src="${song.previewUrl}" style="width: 100%;"></audio>
      `;
      songItem.appendChild(card);
      playlist.appendChild(songItem);
    });
  }

  let moodChart;
  function updateMoodChart() {
    const ctx = document.getElementById('myChart').getContext('2d');
    if (moodChart) {
      moodChart.data.datasets[0].data = moods.map(m => moodCounts[m]);
      moodChart.update();
    } else {
      moodChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: moods,
          datasets: [{
            label: 'Mood Selections',
            data: moods.map(m => moodCounts[m]),
            backgroundColor: '#FF2D55'
          }]
        },
        options: {
          scales: {
            y: {
              beginAtZero: true,
              ticks: { stepSize: 1 }
            }
          }
        }
      });
    }
  }


  const lastMood = localStorage.getItem("lastMood");
  if (lastMood) displayPlaceholderPlaylist(lastMood);
  updateMoodChart();

  
  window.analyzeMood = analyzeMood;
});
