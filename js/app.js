document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Load App Shell (Navbar & Bottom Nav)
    fetch('components/navbar.html')
        .then(response => response.text())
        .then(data => {
            document.getElementById('navbar-container').innerHTML = data;
        })
        .catch(error => console.error('Error loading app shell:', error));

    // 2. Set Current Date in Bengali
    const dateEl = document.getElementById('current-date');
    if(dateEl) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateEl.textContent = new Date().toLocaleDateString('bn-BD', options);
    }

    // 3. Render Upazila Grid (Mobile App Style Cards)
    const gridContainer = document.getElementById('upazila-grid');
    if (gridContainer && typeof kurigramData !== 'undefined') {
        kurigramData.upazilas.forEach(upazila => {
            const card = document.createElement('div');
            // অ্যাপের মত ছোট এবং ক্লিন কার্ড ডিজাইন
            card.className = "bg-white dark:bg-slate-800 p-4 md:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 active:scale-95 active:bg-slate-50 transition-all cursor-pointer flex flex-col items-center text-center";
            
            card.innerHTML = `
                <div class="w-12 h-12 md:w-16 md:h-16 rounded-full bg-kuri-blue/10 flex items-center justify-center mb-3">
                    <i class="${upazila.icon} text-2xl md:text-3xl text-kuri-green"></i>
                </div>
                <h3 class="text-sm md:text-lg font-bold mb-1 text-slate-800 dark:text-white">${upazila.name}</h3>
                <p class="text-[10px] md:text-sm text-slate-500">${upazila.population}</p>
            `;
            
            // আপডেট করা লিংক লজিক
            card.onclick = () => {
                if(upazila.link !== "#") {
                    window.location.href = upazila.link;
                } else {
                    alert('এই উপজেলার পেজটি এখনো তৈরি করা হয়নি!');
                }
            };
            
            gridContainer.appendChild(card);
        });
    }
});