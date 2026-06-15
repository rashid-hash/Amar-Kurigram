// union-manager.js
document.addEventListener("DOMContentLoaded", function () {
    
    // ১. পেজের নাম বের করার সবচেয়ে নিরাপদ উপায়
    let pageKey = "";
    if (typeof currentUnion !== 'undefined') {
        pageKey = currentUnion;
    } else {
        pageKey = window.location.pathname.split('/').pop().replace('.html', '');
    }

    // ২. Database
    const unionDb = {
        // পুরোনো ডাটা স্ট্রাকচার
        "durgapur-union": {
            population: { title: "জনসংখ্যার পরিসংখ্যান (দূর্গাপুর)", total: "৩৫,২০০ জন", male: "১৮,১০০ জন", female: "১৭,১০০ জন", child: "প্রায় ৪,২০০ জন", color: "bg-blue-500", icon: "ph-users" },
            wards: { title: "ওয়ার্ড ভিত্তিক বিবরণী", detail: "দূর্গাপুর ইউনিয়ন পরিষদ সর্বমোট ০৯টি প্রশাসনিক ওয়ার্ডে বিভক্ত। এর মধ্যে ১, ২ ও ৩ নং ওয়ার্ড নদী তীরবর্তী চরাঞ্চল।", color: "bg-green-500", icon: "ph-map-pin" },
            villages: { title: "গ্রাম ও মৌজার তালিকা", detail: "দূর্গাপুর ইউনিয়নে মোট ১৫টি গ্রাম এবং ৩টি মৌজা রয়েছে। উল্লেখযোগ্য গ্রামগুলোর মধ্যে রয়েছে দূর্গাপুর, কিশামত দূর্গাপুর ও দলদলিয়া।", color: "bg-orange-500", icon: "ph-house" },
            holdings: { title: "হোল্ডিং ও ট্যাক্স ডাটা", detail: "সর্বমোট আবাসিক হোল্ডিং প্রায় ৬,১০০ টি এবং বাণিজ্যিক হোল্ডিং ২৫০ টি।", color: "bg-purple-500", icon: "ph-wallet" }
        },
        "begumganj-union": {
            population: { title: "জনসংখ্যার পরিসংখ্যান (বেগমগঞ্জ)", total: "২৪,৫০০ জন", male: "১২,৪০০ জন", female: "১২,১০০ জন", child: "প্রায় ৩,১০০ জন", color: "bg-blue-500", icon: "ph-users" },
            wards: { title: "ওয়ার্ড ভিত্তিক বিবরণী", detail: "বেগমগঞ্জ ইউনিয়ন পরিষদ ৯টি ওয়ার্ডে বিভক্ত। এটি ব্রহ্মপুত্র নদ বেষ্টিত হওয়ায় বেশিরভাগ ওয়ার্ডই চরাঞ্চল ও নদীভাঙন কবলিত।", color: "bg-green-500", icon: "ph-map-pin" },
            villages: { title: "গ্রাম ও মৌজা", detail: "মোট গ্রাম সংখ্যা ১১টি। উল্লেখযোগ্য চরাঞ্চলীয় গ্রামের মধ্যে রয়েছে বেগমগঞ্জ, বালাডোবা, এবং মশালের চর।", color: "bg-orange-500", icon: "ph-house" },
            holdings: { title: "হোল্ডিং ও ট্যাক্স ডাটা", detail: "মোট হোল্ডিং সংখ্যা প্রায় ৪,৮০০ টি।", color: "bg-purple-500", icon: "ph-wallet" }
        },
        "buraburi-union": {
            population: { title: "জনসংখ্যার পরিসংখ্যান (বুড়াবুড়ি)", total: "২৭,২০০ জন", male: "১৩,৮০০ জন", female: "১৩,৪০০ জন", child: "প্রায় ৩,৬০০ জন", color: "bg-blue-500", icon: "ph-users" },
            wards: { title: "ওয়ার্ড ভিত্তিক বিবরণী", detail: "বুড়াবুড়ি ইউনিয়নের ০৯টি ওয়ার্ড সুষমভাবে বিন্যস্ত।", color: "bg-green-500", icon: "ph-map-pin" },
            villages: { title: "গ্রাম ও মৌজা", detail: "মোট গ্রাম ১৩টি এবং মৌজা ৪টি।", color: "bg-orange-500", icon: "ph-house" },
            holdings: { title: "হোল্ডিং ও ট্যাক্স ডাটা", detail: "মোট হোল্ডিং সংখ্যা ৫,১২০ টি।", color: "bg-purple-500", icon: "ph-wallet" }
        }
    };

    // Current page er data database theke khuje ber kora
    const currentData = unionDb[pageKey];
    if (!currentData) {
        console.warn(`No data found for key: ${pageKey}`);
        return;
    }

    // 3. Dynamic Modal HTML Template Injection
    if (!document.getElementById('stat-modal')) {
        const modalHtml = `
        <div id="stat-modal" class="fixed inset-0 z-[110] hidden bg-black/60 items-end md:items-center justify-center backdrop-blur-sm transition-opacity duration-300">
            <div class="bg-white w-full md:max-w-md rounded-t-2xl md:rounded-2xl p-6 shadow-2xl transition-transform duration-300 transform translate-y-full md:translate-y-0 max-h-[85vh] overflow-y-auto">
                <div class="flex items-center justify-between border-b pb-3 mb-4">
                    <div class="flex items-center gap-2">
                        <div id="modal-icon-wrapper" class="w-8 h-8 rounded-full flex items-center justify-center text-white"></div>
                        <h3 id="modal-title" class="font-bold text-lg text-slate-800"></h3>
                    </div>
                    <button onclick="closeStatModal()" class="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center text-slate-500 active:scale-90 transition-transform">
                        <i class="ph-x text-xl"></i>
                    </button>
                </div>
                <div id="modal-body-content" class="space-y-4 text-sm text-slate-600 leading-relaxed"></div>
                <button onclick="closeStatModal()" class="w-full mt-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl text-sm transition-colors">বন্ধ করুন</button>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    // Global Functions for Modal Control
    window.closeStatModal = function() {
        const modal = document.getElementById('stat-modal');
        if(modal) modal.classList.replace('flex', 'hidden');
        document.body.style.overflow = 'auto';
    };

    // Modal এ ডাটা সাজানোর লজিক
    window.showStatDetails = function(type) {
        let dataKey = type;
        if(pageKey === "kurigram-sadar" && type === 'literacy') {
            dataKey = 'literacy';
        } else if (pageKey === "kurigram-sadar" && type === 'holdings') {
            dataKey = 'literacy'; // Fallback for Kurigram Sadar if 'holdings' is clicked but not defined.
        }
        
        const data = currentData[dataKey] || currentData[type];
        if (!data) {
            console.error("Data missing for type:", type);
            return;
        }
        
        document.getElementById('modal-title').innerText = data.title || "বিস্তারিত তথ্য";
        let bodyContent = '';
        
        if(type === 'population') {
            bodyContent = `
                <div class="${data.color || 'bg-blue-500'} p-4 rounded-xl text-white text-center shadow-inner mb-4">
                    <p class="text-xs opacity-90 font-bold uppercase tracking-wider">সর্বমোট জনসংখ্যা</p>
                    <p class="text-3xl font-extrabold mt-1">${data.total}</p>
                </div>
                <div class="space-y-2.5">
                    <div class="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span class="flex items-center gap-2 text-slate-700"><i class="ph-gender-male text-blue-500 text-lg"></i> পুরুষ</span>
                        <span class="font-bold text-slate-900">${data.male}</span>
                    </div>
                    <div class="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span class="flex items-center gap-2 text-slate-700"><i class="ph-gender-female text-pink-500 text-lg"></i> মহিলা</span>
                        <span class="font-bold text-slate-900">${data.female}</span>
                    </div>
                    <div class="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span class="flex items-center gap-2 text-slate-700"><i class="ph-baby text-orange-500 text-lg"></i> অন্যান্য/শিশু</span>
                        <span class="font-bold text-slate-900">${data.child}</span>
                    </div>
                </div>`;
        } else {
            if (data.desc || data.items) {
                if (data.desc) bodyContent += `<p class="mb-3 p-3 bg-blue-50 text-blue-800 rounded-lg text-xs leading-relaxed">${data.desc}</p>`;
                if (data.items && Array.isArray(data.items)) {
                    bodyContent += `<div class="space-y-2.5">`;
                    data.items.forEach(item => {
                        bodyContent += `
                        <div class="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <span class="text-slate-700">${item.label}</span>
                            <span class="font-bold text-slate-900">${item.value}</span>
                        </div>`;
                    });
                    bodyContent += `</div>`;
                }
            } else if (data.detail) {
                bodyContent = `<div class="p-4 bg-slate-50 rounded-xl border border-slate-100 text-justify text-slate-700 leading-relaxed shadow-sm">${data.detail}</div>`;
            }
        }
        
        document.getElementById('modal-body-content').innerHTML = bodyContent;
        const iconWrapper = document.getElementById('modal-icon-wrapper');
        iconWrapper.className = `w-8 h-8 rounded-full flex items-center justify-center text-white ${data.color || 'bg-kuri-green'}`;
        iconWrapper.innerHTML = `<i class="${data.icon || 'ph-info'} text-lg"></i>`;
        
        const modal = document.getElementById('stat-modal');
        if(modal) modal.classList.replace('hidden', 'flex');
        document.body.style.overflow = 'hidden';
    };

    // 4. Automatic Card Scanner (FIXED)
    // নিশ্চিত করে যে, HTML লোড হওয়ার পরেই এই অংশ কাজ করবে
    setTimeout(() => {
        const overviewTab = document.getElementById('content-overview');
        if (overviewTab) {
            // শুধুমাত্র grid-এর ভেতরের প্রথম ৪টি div খুঁজবে
            const cards = overviewTab.querySelectorAll('.grid > div');
            
            // সদর পেজের জন্য types গুলো একটু আলাদা হতে পারে
            let types = ['population', 'wards', 'villages', 'literacy']; // 4th element changed to 'literacy'
            
            // যদি পেজটি ইউনিয়ন হয়, তবে 4th element 'holdings' হবে
            if (pageKey !== 'kurigram-sadar') {
                types = ['population', 'wards', 'villages', 'holdings'];
            }

            cards.forEach((card, index) => {
                if (index < 4) {
                    card.classList.add('cursor-pointer', 'active:scale-95', 'transition-all', 'hover:border-kuri-green/30');
                    
                    // আগের কোন click event থাকলে রিমুভ করে নতুনটা বসাবে
                    card.onclick = function() {
                        showStatDetails(types[index]);
                    };
                    
                    // 'বিস্তারিত দেখুন' লেখাটি যদি আগে থেকে না থাকে তবেই যোগ করবে
                    if(!card.querySelector('.ph-info')) {
                       card.insertAdjacentHTML('beforeend', `<span class="text-[10px] text-kuri-green font-semibold block mt-1"><i class="ph-info"></i> বিস্তারিত দেখুন</span>`);
                    }
                }
            });
        } else {
            console.warn("content-overview ID not found in HTML.");
        }
    }, 100); // 100ms delay to ensure DOM is fully parsed

});