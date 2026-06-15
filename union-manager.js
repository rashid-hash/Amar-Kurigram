// union-manager.js

document.addEventListener("DOMContentLoaded", function () {
    // 1. ডাইনামিক মোডাল টেমপ্লেট বডিতে ইনজেক্ট করা
    if (!document.getElementById('stat-modal')) {
        const modalHtml = `
        <div id="stat-modal" class="fixed inset-0 z-[110] hidden bg-black/60 items-end md:items-center justify-center backdrop-blur-sm">
            <div class="bg-white w-full md:max-w-md rounded-t-2xl md:rounded-2xl p-6 shadow-2xl animate-fade-in-up max-h-[85vh] overflow-y-auto mb-0 md:mb-0">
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

    // 2. সব ইউনিয়নের সহজ ডাটাবেজ (শুধু টেক্সট বসাবেন, ডিজাইন অটোমেটিক হবে)
    const unionDb = {
        // কুড়িগ্রাম পৌরসভার ডাটা
        "kurigram-pourashava": {
            population: { total: "১,৮০,০০০", male: "প্রায় ৯২,০০০ জন", female: "প্রায় ৮৮,০০০ জন", child: "প্রযোজ্য নয়" },
            wards: { 
                desc: "কুড়িগ্রাম পৌরসভা ১৯৭২ সালে প্রতিষ্ঠিত একটি 'ক' শ্রেণির পৌরসভা। এটি ০৯টি প্রশাসনিক ওয়ার্ড নিয়ে গঠিত।", 
                items: [
                    { label: "প্রশাসনিক ওয়ার্ড সংখ্যা:", value: "০৯ টি" },
                    { label: "পৌরসভার শ্রেণি:", value: "'ক' শ্রেণি" },
                    { label: "অফিসিয়াল ওয়েবসাইট:", value: "pourashava.kurigram.gov.bd" }
                ]
            },
            villages: { totalVillages: "২৭+", totalMouzas: "০৯", notable: "কেন্দ্রীয় শহর, খলিলগঞ্জ, ঘোষপাড়া, রৌমারী পাড়া, হাসপাতাল পাড়া" },
            literacy: {
                desc: "আদমশুমারি অনুযায়ী কুড়িগ্রাম পৌরসভার সার্বিক শিক্ষার হার ৬৩.১৮%। জেলা পর্যায়ের সকল প্রধান শিক্ষা প্রতিষ্ঠান এই পৌরসভাতেই অবস্থিত।",
                items: [
                    { label: "সার্বিক শিক্ষার হার:", value: "৬৩.১৮%" },
                    { label: "প্রধান কলেজ:", value: "কুড়িগ্রাম সরকারি কলেজ" },
                    { label: "নাগরিক স্বাস্থ্যসেবা:", value: "নগর স্বাস্থ্য কেন্দ্র চলমান", color: "text-emerald-600" }
                ]
            }
        },
        
        // হলোখানা ইউনিয়নের ডাটা
        "holokhana-union": {
            population: { total: "৩৮,৫১৫", male: "১৯,১০৫ জন", female: "১৯,৪১০ জন", child: "প্রায় ৪,২০০" },
            wards: { 
                desc: "হলোখানা ইউনিয়ন পরিষদ সর্বমোট ০৯টি প্রশাসনিক ওয়ার্ডে বিভক্ত। এর মোট আয়তন প্রায় ২৭.২০ বর্গ কিলোমিটার।", 
                items: [
                    { label: "প্রশাসনিক ওয়ার্ড সংখ্যা:", value: "০৯ টি" },
                    { label: "ইউনিয়নের মোট আয়তন:", value: "২৭.২০ বর্গকিমি" },
                    { label: "ভৌগোলিক অবস্থান:", value: "ধরলা নদীর অববাহিকা" }
                ]
            },
            villages: { totalVillages: "১৫", totalMouzas: "০৪", notable: "হলোখানা, সারডোব, চর হলোখানা, সুভারকুটি, টাপুরচর" },
            literacy: {
                desc: "হলোখানা ইউনিয়নের সার্বিক শিক্ষার হার প্রায় ৪২.০%। শিক্ষা প্রতিষ্ঠানের বিস্তারিত তথ্য নিচে দেওয়া হলো:",
                items: [
                    { label: "সরকারী প্রাথমিক বিদ্যালয়:", value: "১৪ টি" },
                    { label: "মাধ্যমিক বিদ্যালয়:", value: "০৩ টি" },
                    { label: "মাদ্রাসা ও অন্যান্য:", value: "০২ টি", color: "text-emerald-600" }
                ]
            }
        },
        
        // ভোগডাঙ্গা ইউনিয়নের ডাটা
        "bhogdanga-union": {
            population: { total: "৪২,৫০০", male: "২১,৪০০ জন", female: "২১,১০০ জন", child: "প্রায় ৫,১০০" },
            wards: { 
                desc: "ভোগডাঙ্গা ইউনিয়ন পরিষদ সর্বমোট ০৯টি প্রশাসনিক ওয়ার্ডে বিভক্ত। এর উল্লেখযোগ্য অংশ ধরলা নদীর ভাঙন কবলিত চরাঞ্চল।", 
                items: [
                    { label: "প্রশাসনিক ওয়ার্ড সংখ্যা:", value: "০৯ টি" },
                    { label: "ভৌগোলিক অবস্থান:", value: "ধরলা নদীর অববাহিকা" },
                    { label: "ইউনিয়নের বৈশিষ্ট্য:", value: "কৃষি ও নদীমাতৃক" }
                ]
            },
            villages: { totalVillages: "১৫", totalMouzas: "০৪", notable: "ভোগডাঙ্গা, মধ্য কুমরপুর, ধরলার চর, ব্যাপারী পাড়া" },
            literacy: {
                desc: "ভোগডাঙ্গা ইউনিয়নের সার্বিক শিক্ষার হার ৪৫.২%। ইউনিয়নের শিক্ষা প্রতিষ্ঠানের বিস্তারিত নিচে দেওয়া হলো:",
                items: [
                    { label: "সরকারী প্রাথমিক বিদ্যালয়:", value: "১৭ টি" },
                    { label: "মাধ্যমিক বিদ্যালয়:", value: "০৪ টি" },
                    { label: "মাদ্রাসা ও অন্যান্য:", value: "০৩ টি", color: "text-emerald-600" }
                ]
            }
        },

        // পাঁচগাছী ইউনিয়নের ডাটা
        "panchgachhi-union": {
            population: { total: "৩০,৫০০", male: "১৫,৪০০ জন (৫০.৫%)", female: "১৫,১০০ জন (৪৯.৫%)", child: "৩,১০০" },
            wards: { 
                desc: "পাঁচগাছী ইউনিয়ন পরিষদ সর্বমোট ০৯টি প্রশাসনিক ওয়ার্ডে বিভক্ত। ধরলার কোল ঘেঁষে থাকায় এর বেশ কিছু ওয়ার্ড চরাঞ্চলীয়।", 
                items: [
                    { label: "১ থেকে ৩ নং ওয়ার্ড:", value: "ধরলার চর ও নদী তীরবর্তী এলাকা" },
                    { label: "৪ থেকে ৬ নং ওয়ার্ড:", value: "কেন্দ্রীয় বাজার ও সংলগ্ন এলাকা" },
                    { label: "৭ থেকে ৯ নং ওয়ার্ড:", value: "মূল সমতল ও কৃষিনির্ভর জনবসতি" }
                ]
            },
            villages: { totalVillages: "১৪", totalMouzas: "০৩", notable: "পাঁচগাছী, কদমতলা, ধরলার চর, ব্যাপারী পাড়া" },
            literacy: {
                desc: "পাঁচগাছী ইউনিয়নের সার্বিক শিক্ষার হার ৪০.৫%। নিচে বিস্তারিত দেওয়া হলো:",
                items: [
                    { label: "পুরুষ শিক্ষার হার:", value: "৪২.৫%" },
                    { label: "মহিলা শিক্ষার হার:", value: "৩৮.৫%" },
                    { label: "মোট প্রাথমিক বিদ্যালয়:", value: "১২ টি", color: "text-emerald-600" }
                ]
            }
        },

        // কাঁঠালবাড়ী ইউনিয়নের ডাটা
        "kathalbari-union": {
            population: { total: "৩৪,৭৬৬", male: "১৭,۵৪৮ জন", female: "১৭,২১৮ জন", child: "প্রায় ৩,৮০০" },
            wards: { 
                desc: "কাঁঠালবাড়ী ইউনিয়ন পরিষদ সর্বমোট ০৯টি প্রশাসনিক ওয়ার্ডে বিভক্ত। এর মোট আয়তন ২৩.৫৯ বর্গ কিলোমিটার (৯.১১ বর্গ মাইল)।", 
                items: [
                    { label: "প্রশাসনিক ওয়ার্ড সংখ্যা:", value: "০৯ টি" },
                    { label: "ইউনিয়নের মোট আয়তন:", value: "২৩.৫৯ বর্গকিমি" },
                    { label: "প্রতিষ্ঠাকাল:", value: "১৯৪৩ সাল" }
                ]
            },
            villages: { totalVillages: "১৪+", totalMouzas: "১৩", notable: "শিবরাম, প্রতাপ, খলিসা কালুয়া, হরিষ্বর, রায়পুর, জোতগোবর্ধন" },
            literacy: {
                desc: "ইউনিয়ন পরিষদের তথ্যমতে কাঁঠালবাড়ী ইউনিয়নের সার্বিক শিক্ষার হার প্রায় ৭৫.৩৩%। শিক্ষা প্রতিষ্ঠানের বিবরণ নিচে দেওয়া হলো:",
                items: [
                    { label: "শিক্ষার হার (পুরুষ):", value: "৫১.৬৪%" },
                    { label: "শিক্ষার হার (নারী):", value: "৩৮.৭৫%" },
                    { label: "কাঁঠালবাড়ী ডিগ্রী কলেজ:", value: "১৯৯৭ সালে প্রতিষ্ঠিত", color: "text-emerald-600" }
                ]
            }
        },

        // বেলগাছা ইউনিয়নের ডাটা (রিয়েল ডাটা আপডেট)
        "belgacha-union": {
            population: { total: "৩৪,৩৫৩", male: "১৭,১০৫ জন", female: "১৭,২৪৮ জন", child: "প্রায় ৩,৯০০" },
            wards: { 
                desc: "বেলগাছা ইউনিয়ন পরিষদ সর্বমোট ০৯টি প্রশাসনিক ওয়ার্ডে বিভক্ত। কুড়িগ্রাম পৌরসভা সংলগ্ন হওয়ায় এর বেশ কিছু অংশ উন্নত যোগাযোগ ব্যবস্থার আওতাধীন।", 
                items: [
                    { label: "প্রশাসনিক ওয়ার্ড সংখ্যা:", value: "০৯ টি" },
                    { label: "ভৌগোলিক বৈশিষ্ট্য:", value: "পৌরসভা সংলগ্ন আধা-শহুরে এলাকা" },
                    { label: "পোস্ট অফিস:", value: "খলিলগঞ্জ" }
                ]
            },
            villages: { totalVillages: "১১", totalMouzas: "০৪", notable: "মুক্তারাম, হরিরাম, পলাশবাড়ী, ধনঞ্জয়, পশ্চিম কল্যাণ, বিশ্বেশ্বর" },
            literacy: {
                desc: "বেলগাছা ইউনিয়নের সার্বিক শিক্ষার হার প্রায় ৪৬.৫%। শিক্ষা ও আর্থ-সামাজিক উন্নয়নে এখানকার প্রতিষ্ঠানগুলো গুরুত্বপূর্ণ ভূমিকা পালন করছে।",
                items: [
                    { label: "পুরুষ শিক্ষার হার:", value: "৪৯.২%" },
                    { label: "মহিলা শিক্ষার হার:", value: "৪৩.৫%" },
                    { label: "শিক্ষা প্রতিষ্ঠানের সংখ্যা:", value: "১৫ টি+", color: "text-emerald-600" }
                ]
            }
        },

        // মোগলবাসা ইউনিয়নের ডাটা (রিয়েল ডাটা)
        "mogolbasa-union": {
            population: { total: "২৩,৫১৪", male: "১০,৭৬৬ জন", female: "১২,৭৪৮ জন", child: "৭,১৫০" },
            wards: { 
                desc: "মোগলবাসা ইউনিয়ন পরিষদ সর্বমোট ০৯টি প্রশাসনিক ওয়ার্ডে বিভক্ত।", 
                items: [
                    { label: "প্রশাসনিক ওয়ার্ড সংখ্যা:", value: "০৯ টি" },
                    { label: "ইউনিয়নের মোট আয়তন:", value: "১০.০৫ বর্গকিমি" },
                    { label: "জনঘনত্ব (২০২২):", value: "১,৫৮৫ জন/বর্গকিমি" }
                ]
            },
            villages: { totalVillages: "২৪", totalMouzas: "০৭", notable: "মোগলবাসা, সেনের খামার, চর সিতাইঝাড়, কদমতলা" },
            literacy: {
                desc: "মোগলবাসা ইউনিয়নের সার্বিক শিক্ষার হার ৪৫% (২০১১ আদমশুমারি অনুযায়ী)। শিক্ষা প্রতিষ্ঠানের বিস্তারিত নিচে দেওয়া হলো:",
                items: [
                    { label: "সরকারী প্রাথমিক বিদ্যালয়:", value: "০৬ টি" },
                    { label: "মাধ্যমিক বিদ্যালয়:", value: "০৪ টি" },
                    { label: "মাদ্রাসা:", value: "০২ টি", color: "text-emerald-600" }
                ]
            }
        },

        // যাত্রাপুর ইউনিয়নের ডাটা (রিয়েল ডাটা)
        "jatrapur-union": {
            population: { total: "৩৫,৫০০+", male: "১৭,৯০০ জন", female: "১৭,৬০০ জন", child: "৫,২০০" },
            wards: { 
                desc: "যাত্রাপুর ইউনিয়ন পরিষদ সর্বমোট ০৯টি প্রশাসনিক ওয়ার্ডে বিভক্ত। এর আয়তন ৭১.৬১ বর্গ কিলোমিটার যা ব্রহ্মপুত্র নদের অববাহিকায় অবস্থিত।", 
                items: [
                    { label: "প্রশাসনিক ওয়ার্ড সংখ্যা:", value: "০৯ টি" },
                    { label: "ইউনিয়নের মোট আয়তন:", value: "৭১.৬১ বর্গকিমি" },
                    { label: "ভৌগোলিক অবস্থান:", value: "ব্রহ্মপুত্র অববাহিকা ও চরাঞ্চল" }
                ]
            },
            villages: { totalVillages: "৩২", totalMouzas: "০৯", notable: "চরঘনেশ্যাপুর, নওয়ানী পাড়া, ভগবতীপুর, কালির আলগা, চাকেন্দার পাড়" },
            literacy: {
                desc: "চরাঞ্চল হওয়ায় যাত্রাপুর ইউনিয়নের শিক্ষার হার পূর্বে (১৯৯১ সালে ১১.৯%) অনেক কম থাকলেও বর্তমানে তা দ্রুত বৃদ্ধি পাচ্ছে।",
                items: [
                    { label: "বর্তমান আনুমানিক শিক্ষার হার:", value: "৩৫.০%" },
                    { label: "প্রাথমিক ও মাধ্যমিক বিদ্যালয়:", value: "বিদ্যমান" },
                    { label: "শিক্ষার প্রসার ও মানোন্নয়ন:", value: "ক্রমবর্ধমান", color: "text-emerald-600" }
                ]
            }
        },

        // ঘোগাদহ ইউনিয়নের ডাটা (রিয়েল ডাটা)
        "ghogadah-union": {
            population: { total: "৩২,৭৩৫", male: "১৭,০৩০ জন", female: "১৫,৭০৫ জন", child: "প্রায় ৩,৮০০" },
            wards: { 
                desc: "ঘোগাদহ ইউনিয়ন পরিষদ ১৯৭৩ সালে প্রতিষ্ঠিত হয় এবং এটি সর্বমোট ০৯টি প্রশাসনিক ওয়ার্ডে বিভক্ত।", 
                items: [
                    { label: "প্রশাসনিক ওয়ার্ড সংখ্যা:", value: "০৯ টি" },
                    { label: "ইউনিয়নের মোট আয়তন:", value: "২৭.১৪ বর্গকিমি" },
                    { label: "জনঘনত্ব (প্রতি বর্গকিমি):", value: "১,২০০ জন" }
                ]
            },
            villages: { totalVillages: "৫৭", totalMouzas: "০৭", notable: "ঘোগাদহ, পূর্ব কুমরপুর, আরাজী কুমরপুর, খামার বিষ্ণুবল্লভ, রসুলপুর, রাউলিয়া" },
            literacy: {
                desc: "উইকিপিডিয়া ও স্থানীয় জরিপ অনুযায়ী ঘোগাদহ ইউনিয়নের শিক্ষার হার প্রায় ৩০%। ইউনিয়নের শিক্ষা প্রতিষ্ঠানের তালিকা নিচে দেওয়া হলো:",
                items: [
                    { label: "সরকারী প্রাথমিক বিদ্যালয়:", value: "০৭ টি" },
                    { label: "মাধ্যমিক বিদ্যালয়:", value: "০২ টি" },
                    { label: "নুরানী ও এবতেদায়ী মাদ্রাসা:", value: "২০ টি", color: "text-emerald-600" }
                ]
            }
        },
        // এভাবেই অন্যান্য ইউনিয়নের নাম দিয়ে ব্লক তৈরি করতে পারবেন...
    };

    // 3. গ্লোবাল ফাংশন: মডাল বন্ধ করা
    window.closeStatModal = function() {
        const modal = document.getElementById('stat-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            setTimeout(() => { document.body.style.overflow = 'auto'; }, 300);
        }
    };

    // 4. স্মার্ট রেন্ডারিং ইঞ্জিন (আপনার স্ক্রিনশটের ডিজাইন অনুযায়ী HTML জেনারেট করবে)
    window.showStatDetails = function(type) {
        const pageKey = window.location.pathname.split('/').pop().replace('.html', '');
        const currentUnion = unionDb[pageKey];
        
        if (!currentUnion || !currentUnion[type]) {
            alert("এই তথ্যের বিস্তারিত ডাটাবেজে এখনো যুক্ত করা হয়নি।");
            return;
        }

        const data = currentUnion[type];
        let title = "", icon = "", color = "", html = "";

        // ক) জনসংখ্যা টেমপ্লেট
        if (type === 'population') {
            title = "জনসংখ্যার পরিসংখ্যান"; icon = "ph-users"; color = "bg-blue-500";
            html = `
                <div class="bg-[#f2f7ff] p-5 rounded-2xl border border-blue-100 text-center mb-5">
                    <p class="text-xs text-blue-600 font-bold uppercase tracking-wide">সর্বমোট জনসংখ্যা</p>
                    <p class="text-[32px] font-extrabold text-[#1e3a8a] mt-1 tracking-tight">${data.total} <span class="text-2xl">জন</span></p>
                    <p class="text-[11px] text-slate-500 mt-1">সর্বশেষ ইউপি শুমারি ও আদমশুমারি অনুযায়ী</p>
                </div>
                <div class="space-y-3">
                    <div class="flex justify-between items-center bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm">
                        <span class="flex items-center gap-3 text-sm text-slate-600"><i class="ph-gender-male text-blue-500 text-xl"></i> পুরুষ জনসংখ্যা</span>
                        <span class="font-bold text-slate-800">${data.male}</span>
                    </div>
                    <div class="flex justify-between items-center bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm">
                        <span class="flex items-center gap-3 text-sm text-slate-600"><i class="ph-gender-female text-pink-500 text-xl"></i> মহিলা জনসংখ্যা</span>
                        <span class="font-bold text-slate-800">${data.female}</span>
                    </div>
                    <div class="flex justify-between items-center bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm">
                        <span class="flex items-center gap-3 text-sm text-slate-600"><i class="ph-baby text-orange-500 text-xl"></i> শিশু (০-৫ বছর)</span>
                        <span class="font-bold text-slate-800">প্রায় ${data.child} জন</span>
                    </div>
                </div>`;
        } 
        // খ) ওয়ার্ড সংখ্যা টেমপ্লেট
        else if (type === 'wards') {
            title = "ওয়ার্ড ভিত্তিক বিবরণী"; icon = "ph-map-pin"; color = "bg-green-500";
            let itemsHtml = data.items.map(item => `
                <div class="p-3.5 bg-white border border-slate-100 rounded-xl flex flex-col md:flex-row md:justify-between md:items-center gap-1 shadow-sm">
                    <b class="text-slate-800 text-sm">${item.label}</b>
                    <span class="text-slate-600 text-sm">${item.value}</span>
                </div>
            `).join('');
            html = `
                <p class="text-sm text-slate-600 leading-relaxed mb-4">${data.desc}</p>
                <div class="space-y-3">${itemsHtml}</div>`;
        } 
        // গ) গ্রাম ও মৌজা টেমপ্লেট
        else if (type === 'villages') {
            title = "গ্রাম ও মৌজার তালিকা"; icon = "ph-house"; color = "bg-[#f97316]";
            let chips = data.notable.split(',').map(v => `<span class="px-3.5 py-1.5 bg-[#f8fafc] rounded-full border border-slate-200 text-xs font-medium text-slate-600">${v.trim()}</span>`).join('');
            html = `
                <div class="grid grid-cols-2 gap-4 mb-5">
                    <div class="p-5 bg-[#fff7ed] border border-orange-100 rounded-2xl text-center shadow-sm">
                        <p class="text-3xl font-bold text-[#c2410c]">${data.totalVillages} টি</p>
                        <p class="text-xs text-slate-500 font-semibold mt-1">মোট গ্রাম সংখ্যা</p>
                    </div>
                    <div class="p-5 bg-[#faf5ff] border border-purple-100 rounded-2xl text-center shadow-sm">
                        <p class="text-3xl font-bold text-[#7e22ce]">${data.totalMouzas} টি</p>
                        <p class="text-xs text-slate-500 font-semibold mt-1">মোট মৌজা সংখ্যা</p>
                    </div>
                </div>
                <div>
                    <h4 class="font-bold text-sm text-slate-800 mb-3">উল্লেখযোগ্য গ্রামসমূহ:</h4>
                    <div class="flex flex-wrap gap-2">${chips}</div>
                </div>`;
        } 
        // ঘ) হোল্ডিং বা শিক্ষার হার টেমপ্লেট
        else if (type === 'holdings' || type === 'literacy') {
            title = type === 'holdings' ? "হোল্ডিং ও ট্যাক্স ডাটা" : "শিক্ষার হার ও প্রতিষ্ঠান";
            icon = type === 'holdings' ? "ph-hash" : "ph-chart-line-up"; 
            color = "bg-[#a855f7]";
            let itemsHtml = data.items.map(item => `
                <div class="flex justify-between items-center p-3.5 bg-white border border-slate-100 rounded-xl text-sm shadow-sm">
                    <span class="text-slate-600">${item.label}</span>
                    <span class="font-bold ${item.color || 'text-slate-800'}">${item.value}</span>
                </div>
            `).join('');
            html = `
                <p class="text-sm text-slate-600 mb-4 leading-relaxed">${data.desc}</p>
                <div class="space-y-3">${itemsHtml}</div>`;
        }

        // মডালের ভেতর ডাটা সেট করা
        document.getElementById('modal-title').innerText = title;
        document.getElementById('modal-body-content').innerHTML = html;
        
        const iconWrapper = document.getElementById('modal-icon-wrapper');
        iconWrapper.className = `w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md ${color}`;
        iconWrapper.innerHTML = `<i class="${icon} text-2xl"></i>`;
        
        // মডাল ওপেন করা
        const modal = document.getElementById('stat-modal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.style.overflow = 'hidden';
    };
});