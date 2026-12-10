// ========================================
// 休憩内容のデータ
// ========================================

const breakTypes = [
    {
        name: "散歩",
        time: "10～15分",
        effect: "眠気や疲労感の軽減、集中力の回復"
    },
    {
        name: "ストレッチ",
        time: "10～15分",
        effect: "身体の凝り・血流改善、疲労感の軽減"
    },
    {
        name: "食事",
        time: "20～30分",
        effect: "エネルギー補給・気分転換"
    },
    {
        name: "階段昇降",
        time: "2～3分",
        effect: "軽い運動・気分転換"
    },
    {
        name: "筋トレ",
        time: "5～20分",
        effect: "血流促進、脳の活性化"
    },
    {
        name: "仮眠",
        time: "10分～20分",
        effect: "集中力の回復、記憶力学習効率の向上"
    },
    {
        name: "顔を洗う",
        time: "2分～3分",
        effect: "気分転換、覚醒感の向上"
    },
    {
        name: "部屋の片付け",
        time: "5分～10分",
        effect: "作業環境の改善、気分転換"
    },
    {
        name: "窓の外を眺める",
        time: "2分～3分",
        effect: "目の疲れの軽減、注意力の回復"
    },
    {
        name: "雑談",
        time: "5分～10分",
        effect: "活力の向上、孤立感やストレスの軽減"
    }
];


// ========================================
// HTML要素を取得
// ========================================

const breakList = document.querySelector("#breakList");
const breakInput = document.querySelector("#breakInput");
const addButton = document.querySelector("#addButton");
const currentBreakName = document.querySelector("#currentBreakName");
const currentBreakTime = document.querySelector("#currentBreakTime");
const currentBreakEffect = document.querySelector("#currentBreakEffect");
const historyList = document.querySelector("#historyList");


// ========================================
// 左ドロワー群の排他制御（デフォルトはすべて閉じた状態）
// ========================================

const drawers = Array.from(document.querySelectorAll(".left-drawer"));
const iconToolBtns = Array.from(document.querySelectorAll(".icon-tool-btn"));
const menuToggle = document.querySelector("#menuToggle");
const growthDrawerClose = document.querySelector("#growthDrawerClose");
const resetDrawerClose = document.querySelector("#resetDrawerClose");
const howtoDrawerClose = document.querySelector("#howtoDrawerClose");
const howtoSiteLinkBox = document.querySelector("#howtoSiteLinkBox");
const howtoDrawerSlot = document.querySelector("#howtoDrawerSlot");

let activeDrawerId = null;

// PC・モバイル問わずドロワー④（howtoDrawerSlot）内に使用方法ボタンを配置
const syncHowtoLinkPlacement = () => {
    if (!howtoSiteLinkBox || !howtoDrawerSlot) return;
    if (howtoSiteLinkBox.parentElement !== howtoDrawerSlot) {
        howtoDrawerSlot.appendChild(howtoSiteLinkBox);
    }
};

syncHowtoLinkPlacement();

const closeAllDrawers = () => {
    drawers.forEach((drawer) => {
        drawer.classList.remove("is-open");
        drawer.setAttribute("aria-hidden", "true");
    });

    iconToolBtns.forEach((btn) => {
        btn.classList.remove("is-active");
    });

    document.body.classList.remove("menu-open");
    document.body.classList.remove("has-open-drawer");
    activeDrawerId = null;
};

const openDrawer = (drawerId) => {
    const targetDrawer = document.getElementById(drawerId);
    if (!targetDrawer) return;

    // すでに同じドロワーが開いている場合は左へスライドして閉じる
    if (activeDrawerId === drawerId && targetDrawer.classList.contains("is-open")) {
        closeAllDrawers();
        return;
    }

    // 他のドロワーを閉じてから対象を開く（同時表示を防止）
    drawers.forEach((drawer) => {
        if (drawer.id !== drawerId) {
            drawer.classList.remove("is-open");
            drawer.setAttribute("aria-hidden", "true");
        }
    });

    targetDrawer.classList.add("is-open");
    targetDrawer.setAttribute("aria-hidden", "false");
    activeDrawerId = drawerId;

    document.body.classList.add("has-open-drawer");
    if (drawerId === "breakMenu") {
        document.body.classList.add("menu-open");
    } else {
        document.body.classList.remove("menu-open");
    }

    iconToolBtns.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.drawer === drawerId);
    });
};

// 横一列アイコンボタンのイベント登録
iconToolBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        const targetId = btn.dataset.drawer;
        if (targetId) {
            openDrawer(targetId);
        }
    });
});

// 各ドロワーの閉じるボタン（TAP + ←）で左へスライドして非表示にする
if (menuToggle) {
    menuToggle.addEventListener("click", closeAllDrawers);
}
if (growthDrawerClose) {
    growthDrawerClose.addEventListener("click", closeAllDrawers);
}
if (resetDrawerClose) {
    resetDrawerClose.addEventListener("click", closeAllDrawers);
}
if (howtoDrawerClose) {
    howtoDrawerClose.addEventListener("click", closeAllDrawers);
}


// ========================================
// 今日の休憩履歴
// ========================================

const breakHistory = [];
let lastSwitchSeconds = 0;


// ========================================
// 休憩一覧を画面に表示
// ========================================

const displayBreakTypes = () => {
    breakList.innerHTML = "";

    breakTypes.forEach((breakType, index) => {
        const item = document.createElement("button");
        item.type = "button";
        item.classList.add("break-item");

        item.innerHTML = `
            <div class="break-item-top">
                <span class="break-name">${breakType.name}</span>
                <span class="break-time">推奨 ${breakType.time}</span>
            </div>
            <p class="break-effect">${breakType.effect}</p>
        `;

        item.addEventListener("click", () => {
            selectBreak(index);
        });

        breakList.appendChild(item);
    });
};


// ========================================
// 休憩内容を選択
// ========================================

const selectBreak = (index) => {
    const durationSinceSwitch = elapsedSeconds - lastSwitchSeconds;
    let shouldReplaceLatestHistory = false;

    if (breakHistory.length > 0) {
        const previousHistory = breakHistory[breakHistory.length - 1];
        const prevDuration = previousHistory.durationSeconds || 0;

        // タイマー時間が経過しておらず、直前の履歴も未経過（0秒）の場合は最新履歴を入れ替える
        if (durationSinceSwitch <= 0 && prevDuration <= 0) {
            shouldReplaceLatestHistory = true;
        } else {
            previousHistory.durationSeconds = prevDuration + durationSinceSwitch;
            previousHistory.elapsedTime = formatTime(previousHistory.durationSeconds);
        }
    }

    lastSwitchSeconds = elapsedSeconds;

    const selectedBreak = breakTypes[index];

    currentBreakName.textContent = selectedBreak.name;
    currentBreakTime.textContent = selectedBreak.time;
    currentBreakEffect.textContent = selectedBreak.effect;

    isBreakSelected = true;
    startButton.disabled = false;
    pauseButton.disabled = false;

    const items = document.querySelectorAll(".break-item");

    items.forEach((item) => {
        item.classList.remove("selected");
    });

    items[index].classList.add("selected");

    if (shouldReplaceLatestHistory) {
        replaceLatestHistory(selectedBreak);
    } else {
        addHistory(selectedBreak);
    }
};


// ========================================
// 履歴を追加・最新要素を入れ替え
// ========================================

const createHistoryEntry = (breakType) => ({
    name: breakType.name,
    time: breakType.time,
    effect: breakType.effect,
    durationSeconds: 0,
    elapsedTime: formatTime(0)
});

const addHistory = (breakType) => {
    breakHistory.push(createHistoryEntry(breakType));
    displayHistory();
};

const replaceLatestHistory = (breakType) => {
    if (breakHistory.length === 0) {
        addHistory(breakType);
        return;
    }

    breakHistory[breakHistory.length - 1] = createHistoryEntry(breakType);
    displayHistory();
};


// ========================================
// 履歴を画面に表示
// ========================================

const displayHistory = () => {
    historyList.innerHTML = "";

    breakHistory.forEach((breakType) => {
        const item = document.createElement("div");
        item.classList.add("history-item");

        item.innerHTML = `
            <span>${breakType.name}</span>
            <span class="history-time">
                ${breakType.elapsedTime ? breakType.elapsedTime : "-"}
            </span>
        `;

        historyList.appendChild(item);
    });
};


// ========================================
// 自由に休憩内容を追加
// ========================================

const addBreak = () => {
    const name = breakInput.value.trim();

    if (name === "") {
        return;
    }

    const newBreak = {
        name: name,
        time: "時間を設定",
        effect: "自分で追加した休憩"
    };

    breakTypes.unshift(newBreak);
    breakInput.value = "";

    displayBreakTypes();
};

addButton.addEventListener("click", addBreak);

breakInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        addBreak();
    }
});

displayBreakTypes();


// ========================================
// タイマーの状態
// ========================================

let elapsedSeconds = 0;
let timerId = null;
let isRunning = false;

const flowerImg = document.querySelector("#flowerImg");
const timerDisplay = document.querySelector("#timer");
const timerStatus = document.querySelector("#timer-status");
const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");
const resetButton = document.querySelector("#resetButton");

let isBreakSelected = false;

startButton.disabled = true;
pauseButton.disabled = true;


// ========================================
// 時間を「00:00」形式にする
// ========================================

const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    const formattedMinutes = String(minutes).padStart(2, "0");
    const formattedSeconds = String(remainingSeconds).padStart(2, "0");

    return `${formattedMinutes}:${formattedSeconds}`;
};


// ========================================
// タイマー表示を更新
// ========================================

const updateDisplay = () => {
    timerDisplay.textContent = formatTime(elapsedSeconds);
};


// ========================================
// タイマー開始
// ========================================

const startTimer = () => {
    if (isRunning) {
        return;
    }

    isRunning = true;
    timerStatus.textContent = "休憩中";

    timerId = setInterval(() => {
        elapsedSeconds++;
        updateDisplay();
        change();
    }, 1000);
};


// ========================================
// タイマー一時停止
// ========================================

const pauseTimer = () => {
    if (!isRunning) {
        return;
    }

    isRunning = false;
    clearInterval(timerId);
    timerStatus.textContent = "休憩一時停止";
};

startButton.addEventListener("click", () => {
    if (!isBreakSelected) {
        return;
    }

    startTimer();
});

pauseButton.addEventListener("click", () => {
    pauseTimer();
});


// ========================================
// 休憩時間の累積変数（1日の振り返り用）
// ========================================

let totalBreakSeconds =
    Number(localStorage.getItem("cultivateBreakTotalSeconds")) || 0;


const saveReflectionData = () => {
    localStorage.setItem(
        "cultivateBreakTotalSeconds",
        String(totalBreakSeconds)
    );
};


// ========================================
// リセットボタン＆最終確認モーダル（修正案3・4）
// ========================================

const resetConfirmModal = document.querySelector("#resetConfirmModal");
const cancelResetBtn = document.querySelector("#cancelResetBtn");
const confirmResetBtn = document.querySelector("#confirmResetBtn");

const openResetConfirmModal = () => {
    if (!resetConfirmModal) return;
    resetConfirmModal.classList.add("is-open");
    resetConfirmModal.setAttribute("aria-hidden", "false");
};

const closeResetConfirmModal = () => {
    if (!resetConfirmModal) return;
    resetConfirmModal.classList.remove("is-open");
    resetConfirmModal.setAttribute("aria-hidden", "true");
};

if (resetButton) {
    resetButton.addEventListener("click", openResetConfirmModal);
}

if (cancelResetBtn) {
    cancelResetBtn.addEventListener("click", closeResetConfirmModal);
}

if (resetConfirmModal) {
    resetConfirmModal.addEventListener("click", (event) => {
        if (event.target === resetConfirmModal) {
            closeResetConfirmModal();
        }
    });
}

if (confirmResetBtn) {
    confirmResetBtn.addEventListener("click", () => {
        if (breakHistory.length > 0) {
            const currentHistory = breakHistory[breakHistory.length - 1];

            const durationSeconds = elapsedSeconds - lastSwitchSeconds;

            currentHistory.durationSeconds =
                (currentHistory.durationSeconds || 0) + durationSeconds;

            currentHistory.elapsedTime =
                formatTime(currentHistory.durationSeconds);

            displayHistory();
        }

        const savedSeconds =
            Number(localStorage.getItem("cultivateBreakTotalSeconds")) || 0;

        totalBreakSeconds = savedSeconds + elapsedSeconds;

        saveReflectionData();

        const reflectionUrl =
            `reflection.html?breakSeconds=${encodeURIComponent(totalBreakSeconds)}`;

        window.open(reflectionUrl, "_blank");

        clearInterval(timerId);
        isRunning = false;

        elapsedSeconds = 0;
        lastSwitchSeconds = 0;
        updateDisplay();

        timerStatus.textContent = "休憩開始";
        currentBreakName.textContent = "休憩内容を選択してください";
        currentBreakTime.textContent = "〜分";
        currentBreakEffect.textContent = "休憩内容が選択されていません。";

        document.querySelectorAll(".break-item").forEach((item) => {
            item.classList.remove("selected");
        });

        isBreakSelected = false;
        startButton.disabled = true;
        pauseButton.disabled = true;

        illustReset();
        closeResetConfirmModal();
        closeAllDrawers();
    });
}


// ========================================
// 花の成長
// ========================================

const change = () => {
    if (elapsedSeconds <= 900) {
        flowerImg.src = "images/イラスト土.jpg";
    } else if (elapsedSeconds <= 1800) {
        flowerImg.src = "images/イラスト芽.jpg";
    } else if (elapsedSeconds <= 2700) {
        flowerImg.src = "images/イラスト蕾.jpg";
    } else if (elapsedSeconds <= 3600) {
        flowerImg.src = "images/イラスト花.jpg";
    } else if (elapsedSeconds <= 4500) {
        flowerImg.src = "images/イラスト5.PNG";
    } else if (elapsedSeconds <= 5400) {
        flowerImg.src = "images/イラスト6.PNG";
    } else if (elapsedSeconds <= 6300) {
        flowerImg.src = "images/イラスト7.PNG";
    } else if (elapsedSeconds <= 7200) {
        flowerImg.src = "images/イラスト8.PNG";
    } else if (elapsedSeconds <= 8100) {
        flowerImg.src = "images/イラスト9.PNG";
    } else if (elapsedSeconds <= 9000) {
        flowerImg.src = "images/イラスト10.PNG";
    }
};

const illustReset = () => {
    flowerImg.src = "images/イラスト土.jpg";
};


/* ========================================
   ページ読み込み時 & トップ領域スクロール
======================================== */

const loadingScreen = document.querySelector("#loadingScreen");
const loadingBar = document.querySelector("#loadingBar");
const topVisual = document.querySelector("#topVisual");

document.body.classList.add("top-active");

window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
        document.body.classList.remove("top-active");
    } else {
        document.body.classList.add("top-active");
    }
});

window.addEventListener("load", () => {
    setTimeout(() => {
        loadingScreen.classList.add("loaded");
        topVisual.classList.add("show");
    }, 2300);

    setTimeout(() => {
        const timerArea = document.querySelector(".top-layout");

        if (!timerArea) {
            return;
        }

        timerArea.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }, 3300);
});


// ========================================
// モバイル版のナビゲーション & スクロール機能
// ========================================

const mobileMenuBtn = document.querySelector("#mobileMenuBtn");
const menuOverlay = document.querySelector("#menuOverlay");
const scrollToTimerBtn = document.querySelector("#scrollToTimerBtn");
const scrollToBottomBtn = document.querySelector("#scrollToBottomBtn");

// 左下アイコンで休憩メニュードロワーを開閉
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
        openDrawer("breakMenu");
    });
}

// 左側オーバーレイをクリックすると開いている左ドロワーを閉じる
if (menuOverlay) {
    menuOverlay.addEventListener("click", closeAllDrawers);
}

// 真ん中アイコンでタイマーまでスクロール
if (scrollToTimerBtn) {
    scrollToTimerBtn.addEventListener("click", () => {
        const timerCircle =
            document.querySelector(".timer-circle") ||
            document.querySelector("#timer");

        if (timerCircle) {
            timerCircle.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    });
}

// 右アイコンでページ最下部までスクロール
if (scrollToBottomBtn) {
    scrollToBottomBtn.addEventListener("click", () => {
        window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: "smooth"
        });
    });
}