/*
==================================================
MJC Draw / Discard
Version: 6BT v1.25
==================================================
Draw and Discard workflow functions.

Responsibilities:
- Open Draw Tile Screen
- Select drawn tile
- Confirm or cancel draw
- Open Discard Tile Screen
- Select discard tile
- Confirm or cancel discard
- Build Discard Tile Screen display
- Correct Last Entry integration for Draw/Discard

No Mahjong coaching or engine logic belongs in this file.
==================================================
*/

/* ==================================================
   Rapid Draw Entry
   ================================================== */

let rapidDrawNumber = null;

function selectRapidDrawNumber(number) {
  rapidDrawNumber = number;

  const honorChoice = document.getElementById("drawHonorChoice");
  if (honorChoice) {
    honorChoice.innerHTML = "";
  }

  const choices = document.getElementById("drawTileChoices");
  if (!choices) return;

  const suitKeyMap = {
    chars: "char",
    bams: "bam",
    dots: "dot"
  };

  const orderedSuits = [
    displayOrder.firstSuit,
    displayOrder.secondSuit,
    displayOrder.thirdSuit
  ];

  choices.innerHTML = orderedSuits.map(function(suitName) {
    const tileKey = suitKeyMap[suitName] + number;

    return (
      '<button class="rapid-tile-choice" onclick="chooseRapidDrawTile(\'' +
      tileKey +
      '\')">' +
      renderCoachTile(tileKey) +
      '</button>'
    );
  }).join("");
}

function restoreRapidDrawCorrection() {
  if (
  !correctingLastEntry ||
  (
    correctionActionType !== "draw" &&
    correctionActionType !== "claim"
  ) ||
  !correctionTargetTileKey
) {
  return;
}

  const suitedMatch =
    correctionTargetTileKey.match(/^(char|bam|dot)([1-9])$/);

  if (suitedMatch) {
    const number = suitedMatch[2];

    // Show all three same-number suit choices.
    selectRapidDrawNumber(number);

    const choices =
      document.getElementById("drawTileChoices");

    if (!choices) return;

    const buttons =
      choices.querySelectorAll(".rapid-tile-choice");

    buttons.forEach(function(button) {
      const onclickText =
        button.getAttribute("onclick") || "";

      if (
        onclickText.includes(
          "'" + correctionTargetTileKey + "'"
        )
      ) {
        button.classList.add("rapid-correction-target");
      }
    });

    return;
  }

  const honorKeys = [
    "east",
    "south",
    "west",
    "north",
    "red",
    "green",
    "white"
  ];

  if (!honorKeys.includes(correctionTargetTileKey)) {
    return;
  }

  // Restore the previous honor tile.
  selectRapidDrawHonor(correctionTargetTileKey);

  const honorChoice =
    document.getElementById("drawHonorChoice");

  if (!honorChoice) return;

  const tileButton =
    honorChoice.querySelector(".rapid-tile-choice");

  if (tileButton) {
    tileButton.classList.add("rapid-correction-target");
  }

  // Highlight the corresponding honor key too.
  const honorKey =
    document.querySelector(
      '.rapid-honor-key[data-key="' +
      correctionTargetTileKey +
      '"]'
    );

  if (honorKey) {
    honorKey.classList.add("correction-target");
  }
}


function selectRapidDrawHonor(key) {
  const suitChoices = document.getElementById("drawTileChoices");
  if (suitChoices) {
    suitChoices.innerHTML = "";
  }

  const choices = document.getElementById("drawHonorChoice");
  if (!choices) return;

  choices.innerHTML =
    '<button class="rapid-tile-choice" onclick="chooseRapidDrawTile(\'' + key + '\')">' +
      renderCoachTile(key) +
    '</button>';
}

function chooseRapidDrawTile(key) {
  selectedDrawTileKey = key;
  confirmDraw();
}

function createDrawTile(containerId, label, key) {
  const tile = document.createElement("div");
  tile.className = "tile draw-tile";
  tile.id = "draw-tile-" + key;

const isHonorTile =
  key === "east" ||
  key === "south" ||
  key === "west" ||
  key === "north" ||
  key === "red" ||
  key === "green" ||
  key === "white";

const honorsDisabled =
  ruleset === "filipino16" &&
  document.querySelector(
    'input[name="filipinoHonorRadio"]:checked'
  )?.value === "disabled";

tile.classList.toggle(
  "honor-disabled",
  honorsDisabled && isHonorTile
);

  tile.addEventListener("contextmenu", e => e.preventDefault());

  tile.addEventListener("click", function(e) {
    e.preventDefault();
    selectDrawTile(key);
  });

  tile.innerHTML =
    '<div class="tile-name">' + label + '</div>' +
    '<div class="tile-count"></div>';

  document.getElementById(containerId).appendChild(tile);
}

function updateDrawHonorAvailability() {
  const honorsDisabled =
    ruleset === "filipino16" &&
    document.querySelector(
      'input[name="filipinoHonorRadio"]:checked'
    )?.value === "disabled";

  [
    "east",
    "south",
    "west",
    "north",
    "red",
    "green",
    "white"
  ].forEach(function(key) {
    const tile =
      document.getElementById("draw-tile-" + key);

    if (!tile) return;

    tile.classList.toggle(
      "honor-disabled",
      honorsDisabled
    );
  });
}

function buildDrawTiles() {
  document.querySelectorAll(".rapid-draw-key").forEach(function(button) {
    button.addEventListener("click", function() {
      selectRapidDrawNumber(button.dataset.number);
    });
  });

  document.querySelectorAll(".rapid-honor-key").forEach(function(button) {
    button.addEventListener("click", function() {
      selectRapidDrawHonor(button.dataset.key);
    });
  });
}



function claimTile() {
  gameAction = "claim";
  openDrawScreen();
}

function claimChow() {
  gameAction = "claim";
  claimType = "chow";
  openDrawScreen();
}

function claimPong() {
  gameAction = "claim";
  claimType = "pong";
  openDrawScreen();
}

function claimKang() {
  gameAction = "claim";
  claimType = "kang";
  openDrawScreen();
}
 
function claimMahjong() {
  gameAction = "claim";
  claimType = "mahjong";
  openDrawScreen();
}

function openDrawScreen() {
  if (gameAction !== "draw" && gameAction !== "claim") return;

  document.getElementById("tdScreen").classList.add("hidden");
  document.getElementById("hdScreen").classList.add("hidden");
  document.getElementById("discardScreen").classList.add("hidden");
  document.getElementById("drawScreen").classList.remove("hidden");

  showStartingHeader(false);
  applyDisplayOrderToScreens();
  const honorPad = document.querySelector("#drawScreen .rapid-honor-pad");
  const windRow = honorPad.querySelector('[data-key="east"]').parentElement;
  const dragonRow = honorPad.querySelector('[data-key="red"]').parentElement;
  const windLabel = windRow.previousElementSibling;
  const dragonLabel = dragonRow.previousElementSibling;

  const honorElements = displayOrder.honorsOrder === "dragonsFirst"
    ? [dragonLabel, dragonRow, windLabel, windRow]
    : [windLabel, windRow, dragonLabel, dragonRow];

  honorElements.forEach(function(element) {
    honorPad.appendChild(element);
  });

  scrollToTopForScreen();
  clearDrawSelection();
  rapidDrawNumber = null;

  const choices = document.getElementById("drawTileChoices");
  if (choices) {
    choices.innerHTML = "";
  }

const honorChoice = document.getElementById("drawHonorChoice");
if (honorChoice) {
  honorChoice.innerHTML = "";
}

if (document.activeElement) {
  document.activeElement.blur();
}

  selectedDrawSource = null;

const drawMeta = document.getElementById("drawMeta");
const drawTitle = document.getElementById("drawTitle");

if (drawTitle) {
  if (gameAction === "draw") {
    drawTitle.textContent = "Draw Tile";
  } else if (claimType === "chow") {
    drawTitle.textContent = "Chow Tile";
  } else if (claimType === "pong") {
    drawTitle.textContent = "Pong Tile";
  } else if (claimType === "kang") {
    drawTitle.textContent = "Kang Tile";
  } else if (claimType === "mahjong") {
    drawTitle.textContent = "Mahjong Tile";
  } else {
    drawTitle.textContent = "Claim Tile";
  }
}

if (correctingLastEntry) {
  drawMeta.textContent = "Enter the correct tile.";
} else if (gameAction === "draw") {
  drawMeta.textContent = "Enter the tile you drew.";
} else if (claimType === "chow") {
  drawMeta.textContent = "Enter the tile you chowed.";
} else if (claimType === "pong") {
  drawMeta.textContent = "Enter the tile you ponged.";
} else if (claimType === "kang") {
  drawMeta.textContent = "Enter the tile that completes the Kang.";
} else if (claimType === "mahjong") {
  drawMeta.textContent = "Enter the tile that completes Mahjong.";
}

updateDrawHonorAvailability();
applyCorrectionHighlight(gameAction);
restoreRapidDrawCorrection();
}

function selectDrawTile(key) {
 const isHonorTile =
    key === "east" ||
    key === "south" ||
    key === "west" ||
    key === "north" ||
    key === "red" ||
    key === "green" ||
    key === "white";

  const honorsDisabled =
    ruleset === "filipino16" &&
    document.querySelector(
      'input[name="filipinoHonorRadio"]:checked'
    )?.value === "disabled";

  if (honorsDisabled && isHonorTile) {
    return;
  }

  if (counts[key] >= 4) {
    showToast("Maximum copies already in hand.");
    return;
  }

  selectedDrawTileKey = key;
  document.querySelectorAll(".draw-tile").forEach(tile => tile.classList.remove("action-selected", "correction-target"));
  document.getElementById("draw-tile-" + key).classList.add("action-selected");

  const btn = document.getElementById("confirmDrawBtn");
  btn.disabled = false;
  btn.classList.add("enabled");
  btn.classList.remove("disabled");
  document.getElementById("drawMeta").textContent = tileLabels[key] + " selected. Press Confirm.";
}

function clearDrawSelection() {
  selectedDrawTileKey = null;
  document.querySelectorAll(".draw-tile").forEach(tile => tile.classList.remove("action-selected"));
  const btn = document.getElementById("confirmDrawBtn");
  if (btn) {
    btn.disabled = true;
    btn.classList.remove("enabled");
    btn.classList.add("disabled");
  }
  const meta = document.getElementById("drawMeta");
  if (meta) meta.textContent = "Enter the tile you drew or claimed.";
}

function confirmDraw() {
  if (!selectedDrawTileKey) {
    showToast("Select a tile first.");
    return;
  }

  if (counts[selectedDrawTileKey] >= 4) {
    showToast("Maximum copies already in hand.");
    return;
  }

  lastActionSnapshot = makeSnapshot();
  lastActionType = gameAction;
  lastActionSource = gameAction;
  lastActionTileKey = selectedDrawTileKey;

const incomingMeldCandidates =
  findIncomingTileMeldCandidates(
    MJC_STATE.getEngineInput(),
    selectedDrawTileKey
  );

if (gameAction === "claim" && claimType === "chow") {
  const chowCandidates =
    incomingMeldCandidates.filter(
      candidate => candidate.type === "chow"
    );

  if (chowCandidates.length === 0) {
    showToast(
      "Chow not valid. This tile does not complete a Chow."
    );
    return;
  }

  incomingMeldCandidates.length = 0;
  incomingMeldCandidates.push(...chowCandidates);
}

if (gameAction === "claim" && claimType === "pong") {
  const pongCandidates =
    incomingMeldCandidates.filter(
      candidate => candidate.type === "pong"
    );

  if (pongCandidates.length === 0) {
    showToast(
      "Pong not valid. This tile does not complete a Pong."
    );
    return;
  }

  incomingMeldCandidates.length = 0;
  incomingMeldCandidates.push(...pongCandidates);
}

if (gameAction === "claim" && claimType === "kang") {
  const kangCandidates =
    incomingMeldCandidates.filter(
      candidate =>
  candidate.type === "kang" ||
  candidate.type === "news"
    );

  if (kangCandidates.length === 0) {
    showToast(
      "Kang not valid. This tile does not complete a Kang or NEWS."
    );
    return;
  }

  incomingMeldCandidates.length = 0;
  incomingMeldCandidates.push(...kangCandidates);
}




const specialWinningClaim =
  gameAction === "claim" && claimType === "mahjong" &&
  ((escaleraMode && escaleraBoxState.active) ||
    (sevenPairsMode && sevenPairsBoxState.active && sevenPairsBoxState.complete)) &&
  (() => {
    const result = evaluate17TE(MJC_STATE.getEngineInput());
    return (getSpecialCoachingTargets(result.structureState || result) || [])
      .some(target => target.winning === true &&
        target.tileKey === selectedDrawTileKey);
  })();

const sevenPairsPairWaitTile =
  gameAction === "claim" && claimType === "mahjong"
    ? getSevenPairsPairWaitTile()
    : null;


if (
  gameAction === "claim" &&
  claimType === "mahjong"
) {
  const mahjongInput =
    MJC_STATE.getEngineInput();

  mahjongInput.counts = {
    ...mahjongInput.counts,
    [selectedDrawTileKey]:
      (mahjongInput.counts[selectedDrawTileKey] || 0) + 1
  };

  const mahjongResult =
    evaluate17TE(
      mahjongInput,
      { skipMahjongWatch: true }
    );

    if (
    !specialWinningClaim && (sevenPairsPairWaitTile
      ? selectedDrawTileKey !== sevenPairsPairWaitTile
      : !mahjongResult.mahjong)
  ) {
 
    showToast(
      "Mahjong not valid. This tile does not complete Mahjong."
    );
    return;
  }
}


console.log(
  "Incoming meld candidates:",
  incomingMeldCandidates
);

/*
================================================
Siete Pares Mahjong Watch

When the incoming draw completes the ordinary
meld already established by Siete Pares,
preserve that structure and bypass normal MMR.

A competing meld created by the same tile must
not replace the watched Siete Pares meld.
================================================
*/

if (
  (gameAction === "draw" ||
    (gameAction === "claim" && claimType === "mahjong" && specialWinningClaim)) &&
  isSevenPairsMahjongWatch()
) {
  const sevenPairsMeldState =
    getSevenPairsMeldState();

  const watchedDB =
    sevenPairsMeldState.developingBox;

  if (watchedDB) {
    const watchedCompletion =
      incomingMeldCandidates.find(
        function(candidate) {

          if (watchedDB.type === "pc") {
            return (
              candidate.type === "pong" &&
              watchedDB.tiles.every(
                function(tileKey) {
                  return candidate.tiles.includes(tileKey);
                }
              )
            );
          }

          if (
            watchedDB.type === "dsw" ||
            watchedDB.type === "mw" ||
            watchedDB.type === "ew"
          ) {
            return (
              candidate.type === "chow" &&
              watchedDB.tiles.every(
                function(tileKey) {
                  return candidate.tiles.includes(tileKey);
                }
              )
            );
          }

          return false;
        }
      );

    if (watchedCompletion) {
      mmrCommittedBoxes.push({
        action: gameAction,
        tileKey: selectedDrawTileKey,
        candidate: {
          type: watchedCompletion.type,
          tiles: [...watchedCompletion.tiles]
        }
      });

      incomingMeldCandidates.length = 0;
    }
  }
}

if (
  gameAction === "claim" &&
  incomingMeldCandidates.length === 0 &&
  !specialWinningClaim &&
  !(
    sevenPairsPairWaitTile &&
    selectedDrawTileKey === sevenPairsPairWaitTile
  )
) {

  const mahjongInput =
    MJC_STATE.getEngineInput();

  mahjongInput.counts = {
    ...mahjongInput.counts,
    [selectedDrawTileKey]:
      (mahjongInput.counts[selectedDrawTileKey] || 0) + 1
  };

  const mahjongResult =
    evaluate17TE(mahjongInput);

  if (!mahjongResult.mahjong) {
    showToast(
      "Claim not valid. This tile does not complete a meld."
    );
    return;
  }
}


const isSinglePong =
  incomingMeldCandidates.length === 1 &&
  incomingMeldCandidates[0].type === "pong" &&
  !(
    sevenPairsMode &&
    sevenPairsBoxState.active &&
    sevenPairsBoxState.meldBox
  );

if (isSinglePong) {
  mmrState = {
    action: gameAction,
    tileKey: selectedDrawTileKey,
    candidates: incomingMeldCandidates,
    recommendedCandidate:
      incomingMeldCandidates[0],
    selectedCandidate:
      incomingMeldCandidates[0]
  };

  if (shouldProtectOnlyEC()) {
    showECProtectionDialog();
    return;
  }

  // No EC protection needed.
  // Commit the unambiguous Pong before
  // continuing through the normal claim flow.
  mmrCommittedBoxes.push({
    action: mmrState.action,
    tileKey: mmrState.tileKey,
    candidate: {
      type: mmrState.selectedCandidate.type,
      tiles: [...mmrState.selectedCandidate.tiles]
    }
  });

  mmrState = null;
}

const isSingleClaimedSpecialMeld =
  gameAction === "claim" &&
  claimType === "kang" &&
  incomingMeldCandidates.length === 1 &&
  (
    incomingMeldCandidates[0].type === "kang" ||
    incomingMeldCandidates[0].type === "news"
  );

if (isSingleClaimedSpecialMeld) {
  mmrState = {
    action: "claim",
    tileKey: selectedDrawTileKey,
    candidates: incomingMeldCandidates,
    recommendedCandidate:
      incomingMeldCandidates[0],
    selectedCandidate:
      incomingMeldCandidates[0]
  };

  resumeMMRAction();
  return;
}

if (
  claimType !== "mahjong" &&
  incomingMeldCandidates.length > 1
) {

  mmrState = {
  action: gameAction,
  tileKey: selectedDrawTileKey,
  candidates: incomingMeldCandidates,
  recommendedCandidate:
    recommendMMRCandidate(
      MJC_STATE.getEngineInput(),
      selectedDrawTileKey,
      incomingMeldCandidates
    )
};

  console.log(
  "MMR state created:",
  mmrState
);

console.log(
  "MMR candidate before dialog:",
  mmrState
);

openMMRDialog();

return;
}
 
 let previousCompleteBoxes = [];

if (gameAction === "claim") {
  const previousResult = evaluate17TE(
    MJC_STATE.getEngineInput()
  );

  previousCompleteBoxes =
    previousResult.completeBoxes;
}

const preDrawSagasaPong =
  gameAction === "draw"
    ? canonicalStructureState.completeBoxes.find(
        function(box) {
          return (
            box.type === "pong" &&
            box.visibility === "exposed" &&
            box.tiles &&
            box.tiles.length === 3 &&
            box.tiles.every(function(tileKey) {
              return tileKey === selectedDrawTileKey;
            })
          );
        }
      )
    : null;

const preDrawHiddenPong =
  gameAction === "draw"
    ? canonicalStructureState.completeBoxes.find(
        function(box) {
          return (
            box.type === "pong" &&
            box.visibility !== "exposed" &&
            box.tiles &&
            box.tiles.length === 3 &&
            box.tiles.every(function(tileKey) {
              return tileKey === selectedDrawTileKey;
            })
          );
        }
      )
    : null;

const preDrawKangSignatures =
  canonicalStructureState.completeBoxes
    .filter(function(box) {
      return box.type === "kang";
    })
    .map(function(box) {
      return getCompleteBoxSignature(box);
    });

const preDrawResult =
  gameAction === "draw"
    ? evaluate17TE(
        MJC_STATE.getEngineInput()
      )
    : null;

const hadNEWSBeforeDraw =
  Boolean(
    preDrawResult &&
    preDrawResult.structureState.completeBoxes.some(
      function(box) {
        return box.type === "news";
      }
    )
  );

mahjongWatchBeforeDraw =
  Boolean(
    preDrawResult &&
    preDrawResult.mahjongWatch === true
  );

captureInitialTiles();

counts[selectedDrawTileKey] += 1;

if (gameAction === "draw") {
  recordGameAction("D", selectedDrawTileKey);
}

if (gameAction === "claim" && claimType === "chow") {
  recordGameAction("C", selectedDrawTileKey);
}

if (gameAction === "claim" && claimType === "pong") {
  recordGameAction("P", selectedDrawTileKey);
}

if (gameAction === "claim" && claimType === "mahjong") {
  recordGameAction("Mahjong", selectedDrawTileKey);
}

syncEscaleraAfterHandChange();
syncSevenPairsAfterHandChange();

if (gameAction === "claim") {
  const currentResult = evaluate17TE(
    MJC_STATE.getEngineInput()
  );

  const claimedBoxes =
    getClaimedCompleteBoxes(
      selectedDrawTileKey,
      previousCompleteBoxes,
      currentResult.completeBoxes
    );

console.log(
  "Claimed Complete Boxes:",
  claimedBoxes
);

  if (claimedBoxes.length === 1) {
    setCompleteBoxVisibility(
      claimedBoxes[0].boxId,
      "exposed"
    );
  }

  if (claimedBoxes.length > 1) {
    console.log(
      "MMR detected:",
      claimedBoxes
    );
  }
}

if (
  gameAction === "draw" &&
  !kangReplacementDraw
) {
  const currentResult =
    evaluate17TE(
      MJC_STATE.getEngineInput()
    );

if (preDrawHiddenPong) {
  const hiddenPongKang = {
    type: "kang",
    tiles: [
      selectedDrawTileKey,
      selectedDrawTileKey,
      selectedDrawTileKey,
      selectedDrawTileKey
    ],
    visibility: "hidden",
    boxId: preDrawHiddenPong.boxId
  };

 mmrState = {
  action: "hidden-kang-after-draw",
  tileKey: selectedDrawTileKey,
  candidates: [hiddenPongKang],
  recommendedCandidate: hiddenPongKang,
  selectedCandidate: hiddenPongKang,
  sourceBoxId: preDrawHiddenPong.boxId,
  skipCommit: true
};

  openMMRDialog();
  return;
}

const deferredPKC =
  currentResult.structureState.developingBoxes.find(
    function(box) {
      return box.type === "pkc";
    }
  );

if (
  deferredPKC &&
  !(
    deferredPKC.candidateType === "news" &&
    hadNEWSBeforeDraw
  )
) {
  const isNewsPKC =
    deferredPKC.candidateType === "news";

  if (isNewsPKC) {
    const deferredNEWS = {
      type: "news",
      tiles: [
        "north",
        "east",
        "west",
        "south"
      ],
      visibility: "hidden"
    };

    mmrState = {
      action: "hidden-kang-after-draw",
      tileKey: "news",
      candidates: [deferredNEWS],
      recommendedCandidate: deferredNEWS,
      selectedCandidate: deferredNEWS,
      fromPKC: true,
      skipCommit: true
    };
  } else {
    const pkcTileKey =
      deferredPKC.tiles[0];

    const deferredPKCKang = {
      type: "kang",
      tiles: [
        pkcTileKey,
        pkcTileKey,
        pkcTileKey,
        pkcTileKey
      ],
      visibility: "hidden"
    };

    mmrState = {
      action: "hidden-kang-after-draw",
      tileKey: pkcTileKey,
      candidates: [deferredPKCKang],
      recommendedCandidate: deferredPKCKang,
      selectedCandidate: deferredPKCKang,
      fromPKC: true,
      skipCommit: true
    };
  }

  openMMRDialog();
  return;
}


const sagasaPong =
  preDrawSagasaPong;

if (sagasaPong) {
  const sagasaKang = {
    type: "kang",
    tiles: [
      selectedDrawTileKey,
      selectedDrawTileKey,
      selectedDrawTileKey,
      selectedDrawTileKey
    ],
    visibility: "exposed",
    boxId: sagasaPong.boxId
  };

  mmrState = {
    action: "sagasa-after-draw",
    tileKey: selectedDrawTileKey,
    candidates: [sagasaKang],
    recommendedCandidate: sagasaKang,
    selectedCandidate: sagasaKang,
    sourceBoxId: sagasaPong.boxId,
    skipCommit: true
  };

  openMMRDialog();
  return;
}


  const declarableKang =
  currentResult.structureState.completeBoxes.find(function(box) {
    return (
      box.type === "kang" &&
      box.visibility !== "exposed" &&
      !preDrawKangSignatures.includes(
        getCompleteBoxSignature(box)
      )
    );
  });


if (declarableKang) {
  const kangTileKey =
    declarableKang.tiles[0];

  const exposedPong =
    canonicalStructureState.completeBoxes.find(
      function(box) {
        return (
          box.type === "pong" &&
          box.visibility === "exposed" &&
          box.tiles &&
          box.tiles.length === 3 &&
          box.tiles.every(function(tileKey) {
            return tileKey === kangTileKey;
          })
        );
      }
    );

console.log(
  "Sagasa check:",
  {
    kangTileKey: kangTileKey,
    completeBoxes:
      canonicalStructureState.completeBoxes,
    exposedPong: exposedPong
  }
);


  const isSagasa =
    Boolean(exposedPong);

  mmrState = {
    action: isSagasa
      ? "sagasa-after-draw"
      : "hidden-kang-after-draw",

    tileKey: kangTileKey,
    candidates: [declarableKang],
    recommendedCandidate: declarableKang,
    selectedCandidate: declarableKang,
    sourceBoxId: exposedPong
      ? exposedPong.boxId
      : null,
    skipCommit: true
  };

  openMMRDialog();
  return;
}


const declarableNEWS =
  currentResult.structureState.completeBoxes.find(function(box) {
    return (
      box.type === "news" &&
      box.visibility !== "exposed"
    );
  });

if (
  declarableNEWS &&
  ignoredNEWS !== true &&
  !hadNEWSBeforeDraw
) {
  mmrState = {
    action: "hidden-news-after-draw",
    tileKey: "news",
    candidates: [declarableNEWS],
    recommendedCandidate: declarableNEWS,
    selectedCandidate: declarableNEWS,
    skipCommit: true
  };

  openMMRDialog();
  return;
}
}
  lockHandContext();

  phase = "game";
  hdMode = "current";
  gameAction = "discard";
  kangReplacementDraw = false;
  replacementDrawSource = null;
  lastDrawnTileKey = selectedDrawTileKey;
  if (lastActionType === "draw") {
    escaleraDrawCount++;
  }
  revisionReturnHDMode = "current";
  revisionTarget = null;  
  correctingLastEntry = false;
  correctionTargetTileKey = null;
  correctionActionType = null;

  showHD();
  if (lastActionType === "draw") {
    const actionIndex = gameTranscript.actions.length - 1;
    const recordedAction = gameTranscript.actions[actionIndex];

    if (
      recordedAction &&
      recordedAction.type === "D" &&
      !gameTranscript.replaySteps.some(
        step => step.actionIndex === actionIndex
      )
    ) {
      const replayResult = evaluate17TE(
        MJC_STATE.getEngineInput()
      );

      const replayStructure =
        replayResult.structureState || replayResult;

      gameTranscript.replaySteps.push({
        type: "draw",
        actionIndex: actionIndex,
        tileKey: recordedAction.tileKey,
        structure: JSON.parse(JSON.stringify({
          completeBoxes: replayStructure.completeBoxes,
          developingBoxes: replayStructure.developingBoxes,
          halfEye: replayStructure.halfEye,
          reserves: replayStructure.reserves
        }))
      });
    }
  }
  if (lastActionType === "claim") {
    const actionIndex = gameTranscript.actions.length - 1;
    const recordedAction = gameTranscript.actions[actionIndex];

    if (
      recordedAction &&
      (["C", "P", "Mahjong"].includes(recordedAction.type)) &&
      !gameTranscript.replaySteps.some(
        step => step.actionIndex === actionIndex
      )
    ) {
      const replayResult = evaluate17TE(
        MJC_STATE.getEngineInput()
      );

      const replayStructure =
        replayResult.structureState || replayResult;

      gameTranscript.replaySteps.push({
        type: recordedAction.type === "Mahjong"
          ? "mahjong"
          : (recordedAction.type === "C" ? "chow" : "pong"),
        actionIndex: actionIndex,
        tileKey: recordedAction.tileKey,
        structure: JSON.parse(JSON.stringify({
          completeBoxes: replayStructure.completeBoxes,
          developingBoxes: replayStructure.developingBoxes,
          halfEye: replayStructure.halfEye,
          reserves: replayStructure.reserves
        }))
      });
    }
  }


}

function shouldProtectOnlyEC() {
  if (
    !mmrState ||
    !mmrState.selectedCandidate
  ) {
    return false;
  }


  const completeBoxCount =
    canonicalStructureState.completeBoxes.length;

  // EC protection applies only in Completion Phase.
  if (completeBoxCount < getStandardMeldTarget(ruleset) - 1) {
    return false;
  }

  const eyeCandidates =
    canonicalStructureState.developingBoxes.filter(
      function(box) {
        return box.type === "ec";
      }
    );

  // Protection is only needed when there is one EC.
  if (eyeCandidates.length !== 1) {
    return false;
  }

  const ec = eyeCandidates[0];
  const candidate =
    mmrState.selectedCandidate;

  // The candidate must consume the tiles
  // belonging to the only EC.
  return ec.tiles.every(function(tileKey) {
    return candidate.tiles.includes(tileKey);
  });
}

function resumeMMRAction() {
  if (!mmrState) {
  return;
}

if (mmrState.action === "sagasa-after-draw") {
  // Replay Hand: capture the draw before Sagasa
  // promotes the Exposed Pong to an Exposed Kang.
  const drawActionIndex = gameTranscript.actions.length - 1;
  const drawAction = gameTranscript.actions[drawActionIndex];

  if (
    drawAction &&
    drawAction.type === "D" &&
    !gameTranscript.replaySteps.some(
      step => step.actionIndex === drawActionIndex
    )
  ) {
    const replayResult = evaluate17TE(
      MJC_STATE.getEngineInput()
    );

    const replayStructure =
      replayResult.structureState || replayResult;

    gameTranscript.replaySteps.push({
      type: "draw",
      actionIndex: drawActionIndex,
      tileKey: drawAction.tileKey,
      structure: JSON.parse(JSON.stringify({
        completeBoxes: replayStructure.completeBoxes,
        developingBoxes: replayStructure.developingBoxes,
        halfEye: replayStructure.halfEye,
        reserves: replayStructure.reserves
      }))
    });
  }  

const sagasaBox =
    mmrState.selectedCandidate;

  const sagasaTileKey =
    sagasaBox && sagasaBox.tiles
      ? sagasaBox.tiles[0]
      : null;

  if (sagasaTileKey) {

    // Promote the existing Exposed Pong
    // into an Exposed Kang.
    mmrCommittedBoxes =
      mmrCommittedBoxes.filter(function(commitment) {
        const candidate =
          commitment.candidate;

        const isMatchingPong =
          candidate &&
          candidate.type === "pong" &&
          candidate.tiles &&
          candidate.tiles.length === 3 &&
          candidate.tiles.every(function(tileKey) {
            return tileKey === sagasaTileKey;
          });

        return !isMatchingPong;
      });

    mmrCommittedBoxes.push({
      action: "sagasa-after-draw",
      tileKey: sagasaTileKey,
      candidate: {
        type: "kang",
        tiles: [
          sagasaTileKey,
          sagasaTileKey,
          sagasaTileKey,
          sagasaTileKey
        ],
        visibility: "exposed"
      }
    });

    recordGameAction("K", sagasaTileKey);

    const declarationResult =
      evaluate17TE(
        MJC_STATE.getEngineInput()
      );

    const declaredKang =
      declarationResult.completeBoxes.find(function(box) {
        return (
          box.type === "kang" &&
          box.tiles &&
          box.tiles.length === 4 &&
          box.tiles.every(function(tileKey) {
            return tileKey === sagasaTileKey;
          })
        );
      });

    if (declaredKang) {
      setCompleteBoxVisibility(
        declaredKang.boxId,
        "exposed"
      );
    }
  }

  lockHandContext();

  phase = "game";
  hdMode = "current";
  gameAction = "draw";
  kangReplacementDraw = true;
  replacementDrawSource = "sagasa";
  claimType = null;

  lastDrawnTileKey =
    selectedDrawTileKey;

  revisionReturnHDMode = "current";
  revisionTarget = null;
  correctingLastEntry = false;
  correctionTargetTileKey = null;
  correctionActionType = null;

    mmrState = null;

  showHD();

  // Replay Hand: record the completed Sagasa Kang.
  const actionIndex = gameTranscript.actions.length - 1;
  const recordedAction = gameTranscript.actions[actionIndex];

  if (
    recordedAction &&
    recordedAction.type === "K" &&
    !gameTranscript.replaySteps.some(
      step => step.actionIndex === actionIndex
    )
  ) {
    const replayResult = evaluate17TE(
      MJC_STATE.getEngineInput()
    );

    const replayStructure =
      replayResult.structureState || replayResult;

    gameTranscript.replaySteps.push({
      type: "kang",
      actionIndex: actionIndex,
      tileKey: recordedAction.tileKey,
      structure: JSON.parse(JSON.stringify({
        completeBoxes: replayStructure.completeBoxes,
        developingBoxes: replayStructure.developingBoxes,
        halfEye: replayStructure.halfEye,
        reserves: replayStructure.reserves
      }))
    });
  }

  return;
}



if (mmrState.action === "hidden-kang-after-draw") {
  // Replay Hand: capture the draw before
  // declaring the Hidden Kang.
  if (
  mmrState.selectedCandidate?.type === "kang" ||
  mmrState.selectedCandidate?.type === "news"
) {
    const actionIndex = gameTranscript.actions.length - 1;
    const recordedAction = gameTranscript.actions[actionIndex];

    if (
      recordedAction &&
      recordedAction.type === "D" &&
      !gameTranscript.replaySteps.some(
        step => step.actionIndex === actionIndex
      )
    ) {
      const replayResult = evaluate17TE(
        MJC_STATE.getEngineInput()
      );

      const replayStructure =
        replayResult.structureState || replayResult;

      gameTranscript.replaySteps.push({
        type: "draw",
        actionIndex: actionIndex,
        tileKey: recordedAction.tileKey,
        structure: JSON.parse(JSON.stringify({
          completeBoxes: replayStructure.completeBoxes,
          developingBoxes: replayStructure.developingBoxes,
          halfEye: replayStructure.halfEye,
          reserves: replayStructure.reserves
        }))
      });
    }
  }
  const kangBox =
  mmrState.selectedCandidate;

const isNewsDeclaration =
  kangBox &&
  kangBox.type === "news";

if (isNewsDeclaration) {

  deferredKangTileKeys =
    deferredKangTileKeys.filter(function(tileKey) {
      return tileKey !== "news";
    });

  ignoredNEWS = false;

  const declarationResult =
    evaluate17TE(
      MJC_STATE.getEngineInput()
    );

  const declaredNEWS =
    declarationResult.structureState.completeBoxes.find(
      function(box) {
        return box.type === "news";
      }
    );

  if (declaredNEWS) {
    setCompleteBoxVisibility(
      declaredNEWS.boxId,
      "hidden"
    );
      }

  recordGameAction("K", "NEWS");
} else {

const kangTileKey =
  kangBox && kangBox.tiles
    ? kangBox.tiles[0]
    : null;

if (kangTileKey) {

deferredKangTileKeys =
  deferredKangTileKeys.filter(function(tileKey) {
    return tileKey !== kangTileKey;
  });

  // Promote an existing committed Pong
  // into this newly declared Hidden Kang.
  mmrCommittedBoxes =
    mmrCommittedBoxes.filter(function(commitment) {
      const candidate =
        commitment.candidate;

      const isMatchingPong =
        candidate &&
        candidate.type === "pong" &&
        candidate.tiles &&
        candidate.tiles.length === 3 &&
        candidate.tiles.every(function(tileKey) {
          return tileKey === kangTileKey;
        });

      return !isMatchingPong;
    });

  mmrCommittedBoxes.push({
    action: "hidden-kang-after-draw",
    tileKey: kangTileKey,
    candidate: {
      type: "kang",
      tiles: [
        kangTileKey,
        kangTileKey,
        kangTileKey,
        kangTileKey
      ],
      visibility: "hidden"
    }
  });

  recordGameAction("K", kangTileKey);

  const declarationResult =
    evaluate17TE(
      MJC_STATE.getEngineInput()
    );


  const declaredKang =
    declarationResult.completeBoxes.find(function(box) {
      return (
        box.type === "kang" &&
        box.tiles.length === 4 &&
        box.tiles.every(function(tileKey) {
          return tileKey === kangTileKey;
        })
      );
    });

  if (declaredKang) {
    setCompleteBoxVisibility(
      declaredKang.boxId,
      "hidden"
    );
  }
}

}
  lockHandContext();


  phase = "game";
  hdMode = "current";
  gameAction = "draw";
  kangReplacementDraw = true;
  replacementDrawSource =
  mmrState.selectedCandidate &&
  mmrState.selectedCandidate.type === "news"
    ? "news"
    : "kang";
  claimType = null;

  lastDrawnTileKey =
    selectedDrawTileKey;

  revisionReturnHDMode = "current";
  revisionTarget = null;
  correctingLastEntry = false;
  correctionTargetTileKey = null;
  correctionActionType = null;

    mmrState = null;

  showHD();

  const actionIndex = gameTranscript.actions.length - 1;
  const recordedAction = gameTranscript.actions[actionIndex];

  if (
    recordedAction &&
    recordedAction.type === "K" &&
    !gameTranscript.replaySteps.some(
      step => step.actionIndex === actionIndex
    )
  ) {
    const replayResult = evaluate17TE(
      MJC_STATE.getEngineInput()
    );

    const replayStructure =
      replayResult.structureState || replayResult;

    gameTranscript.replaySteps.push({
      type: "kang",
      actionIndex: actionIndex,
      tileKey: recordedAction.tileKey,
      structure: JSON.parse(JSON.stringify({
        completeBoxes: replayStructure.completeBoxes,
        developingBoxes: replayStructure.developingBoxes,
        halfEye: replayStructure.halfEye,
        reserves: replayStructure.reserves
      }))
    });
  }

  return;
}

if (mmrState.action === "hidden-news-after-draw") {
  const declarationResult =
    evaluate17TE(
      MJC_STATE.getEngineInput()
    );

  const declaredNEWS =
    declarationResult.structureState.completeBoxes.find(
      function(box) {
        return box.type === "news";
      }
    );

  if (declaredNEWS) {
    setCompleteBoxVisibility(
      declaredNEWS.boxId,
      "hidden"
    );
      }

  recordGameAction("K", "NEWS");

ignoredNEWS = false;

  lockHandContext();

  phase = "game";
  hdMode = "current";
  gameAction = "draw";
  kangReplacementDraw = true;
  replacementDrawSource = "news";
  claimType = null;

  lastDrawnTileKey =
    selectedDrawTileKey;

  revisionReturnHDMode = "current";
  revisionTarget = null;
  correctingLastEntry = false;
  correctionTargetTileKey = null;
  correctionActionType = null;

  mmrState = null;

  showHD();
  return;
}

  if (
    shouldProtectOnlyEC() &&
    !mmrState.ecProtectionOverride
  ) {
    showECProtectionDialog();
    return;
  }

  if (
  mmrState.selectedCandidate &&
  !mmrState.skipCommit
) {
  const selectedCandidate =
    mmrState.selectedCandidate;

  // If a Pong is being promoted to a Kang,
  // remove the old Pong commitment first.
  if (
    selectedCandidate.type === "kang" &&
    selectedCandidate.tiles &&
    selectedCandidate.tiles.length === 4
  ) {
    const kangTileKey =
      selectedCandidate.tiles[0];

    mmrCommittedBoxes =
      mmrCommittedBoxes.filter(function(commitment) {
        const candidate =
          commitment.candidate;

        const isMatchingPong =
          candidate &&
          candidate.type === "pong" &&
          candidate.tiles &&
          candidate.tiles.length === 3 &&
          candidate.tiles.every(function(tileKey) {
            return tileKey === kangTileKey;
          });

        return !isMatchingPong;
      });
  }

  mmrCommittedBoxes.push({
    action: mmrState.action,
    tileKey: mmrState.tileKey,
    candidate: {
      type: selectedCandidate.type,
      tiles: [...selectedCandidate.tiles]
    }
  });
}

  const selectedTileKey =
  mmrState.tileKey;

const claimedMeldType =
  mmrState.action === "claim"
    ? mmrState.selectedCandidate?.type
    : null;

// Capture the starting hand before adding the incoming tile.
captureInitialTiles();

counts[selectedTileKey] += 1;

if (mmrState.action === "draw") {
  recordGameAction("D", selectedTileKey);
} else if (claimedMeldType === "chow") {
  recordGameAction("C", selectedTileKey);
} else if (claimedMeldType === "pong") {
  recordGameAction("P", selectedTileKey);
} else if (claimedMeldType === "kang") {
  recordGameAction("K", selectedTileKey);
} else if (claimedMeldType === "news") {
  recordGameAction("K", "NEWS");
}

syncEscaleraAfterHandChange();
syncSevenPairsAfterHandChange();


  const protectedInput =
  MJC_STATE.getEngineInput();

console.log(
  "Protected Input:",
  protectedInput
);

const result =
  evaluate17TE(
    protectedInput
  );


  console.log(
    "17TE after MMR selection:",
    result
  );

if (mmrState.action === "claim") {
  const selectedBox =
    result.completeBoxes.find(function(box) {
      return (
        box.type === mmrState.selectedCandidate.type &&
        getCompleteBoxSignature(box) ===
          getCompleteBoxSignature(
            mmrState.selectedCandidate
          )
      );
    });

  if (selectedBox) {
    setCompleteBoxVisibility(
      selectedBox.boxId,
      "exposed"
    );
  }
}

  lockHandContext();

 phase = "game";
 hdMode = "current";

if (
  mmrState.selectedCandidate &&
  (
    mmrState.selectedCandidate.type === "kang" ||
    mmrState.selectedCandidate.type === "news"
  )
) {
  gameAction = "draw";
  kangReplacementDraw = true;
  replacementDrawSource =
    mmrState.selectedCandidate.type;
} else {
  gameAction = "discard";
  kangReplacementDraw = false;
}

lastDrawnTileKey =
  selectedTileKey;
  revisionReturnHDMode = "current";
  revisionTarget = null; 
  correctingLastEntry = false;
  correctionTargetTileKey = null;
  correctionActionType = null;

  mmrState = null;

  showHD();
  const actionIndex = gameTranscript.actions.length - 1;
  const recordedAction = gameTranscript.actions[actionIndex];

  if (
  recordedAction &&
  (
    recordedAction.type === "C" ||
        (
      recordedAction.type === "K" &&
      (
        claimedMeldType === "kang" ||
        claimedMeldType === "news"
      )
    )
  ) &&
  !gameTranscript.replaySteps.some(
    step => step.actionIndex === actionIndex
  )
) {

    const replayResult = evaluate17TE(
      MJC_STATE.getEngineInput()
    );

    const replayStructure =
      replayResult.structureState || replayResult;

    gameTranscript.replaySteps.push({
      type: recordedAction.type === "K" ? "kang" : "chow",
      actionIndex: actionIndex,
      tileKey: recordedAction.tileKey,
      structure: JSON.parse(JSON.stringify({
        completeBoxes: replayStructure.completeBoxes,
        developingBoxes: replayStructure.developingBoxes,
        halfEye: replayStructure.halfEye,
        reserves: replayStructure.reserves
      }))
    });
  }

}

function cancelDraw() {
  if (
    correctingLastEntry &&
    cleCancelState
  ) {

    gameTranscript.actions = JSON.parse(
      JSON.stringify(cleCancelState.transcriptActions)
    );
    gameTranscript.replaySteps = JSON.parse(
      JSON.stringify(cleCancelState.transcriptReplaySteps)
    );

    restoreSnapshot(
      cleCancelState.currentState
    );

    lastActionSnapshot =
      cleCancelState.lastActionSnapshot;

    lastActionType =
      cleCancelState.lastActionType;

    lastActionTileKey =
      cleCancelState.lastActionTileKey;

    correctingLastEntry = false;
    correctionTargetTileKey = null;
    correctionActionType = null;
    cleCancelState = null;

    showHD();
    return;
  }

  gameAction = "draw";
  claimType = null;
  showHD();
}


function openDiscardScreen() {
  if (gameAction !== "discard") return;

  document.getElementById("tdScreen").classList.add("hidden");
  document.getElementById("hdScreen").classList.add("hidden");
  document.getElementById("drawScreen").classList.add("hidden");
  document.getElementById("discardScreen").classList.remove("hidden");

  showStartingHeader(false);
  updateDiscardContext();
  scrollToTopForScreen();
  selectedDiscardTileKey = null;
  if (coachingOn) {
  buildCoachingDiscardDisplay();
} else {
  buildDiscardDisplay();
}
  updateDiscardContext();
  applyCorrectionHighlight("discard");
}


function selectDiscardTile(key, tileElement = null) {
  if (counts[key] <= 0) return;

  selectedDiscardTileKey = key;

  document.querySelectorAll(".discard-tile").forEach(function(tile) {
    tile.classList.remove(
      "action-selected",
      "correction-target"
    );
  });

  const target =
    tileElement ||
    document.querySelector(
      '.discard-tile[data-key="' + key + '"]'
    );

  if (target) {
    target.classList.add("action-selected");
  }

  confirmDiscard();
}

function requestCHDDiscardConfirmation() {
  if (gameAction !== "discard") return;

  if (!selectedDiscardTileKey) {
    showToast("Select a tile to discard.");
    return;
  }

  const tileName =
  tileLabels[selectedDiscardTileKey] ||
  selectedDiscardTileKey;

document
  .getElementById("chdDiscardConfirmMessage")
  .innerHTML =  
    '<div class="discard-confirm-tile">' +
      renderCoachTile(selectedDiscardTileKey) +
    '</div>' +
    '<div>' + tileName + '</div>';

  document
    .getElementById("chdDiscardConfirmDialog")
    .classList.remove("hidden");
}

function cancelCHDDiscardConfirmation() {
  document
    .getElementById("chdDiscardConfirmDialog")
    .classList.add("hidden");
}

function confirmCHDDiscardSelection() {
  document
    .getElementById("chdDiscardConfirmDialog")
    .classList.add("hidden");

  confirmDiscard();
}

function confirmDiscard() {
  if (!selectedDiscardTileKey) {
    showToast("Select a tile first.");
    return;
  }
  if (counts[selectedDiscardTileKey] <= 0) return;

  if (!mahjongWatchECDiscardOverride) {
    const currentResult =
      evaluate17TE(
        MJC_STATE.getEngineInput()
      );

    const structureState =
      currentResult.structureState ||
      currentResult;

    const eyeCandidates =
      structureState.developingBoxes.filter(
        function(box) {
          return box.type === "ec";
        }
      );

    const onlyEye =
      eyeCandidates.length === 1
        ? eyeCandidates[0]
        : null;

    const discardingOnlyEye =
  mahjongWatchBeforeDraw === true &&
  onlyEye &&
  onlyEye.tiles.includes(
    selectedDiscardTileKey
  );



    if (discardingOnlyEye) {
      showMahjongWatchECDialog();
      return;
    }
  }

  mahjongWatchECDiscardOverride = false;


  lastActionSnapshot = makeSnapshot();
  lastActionType = "discard";
  lastActionTileKey = selectedDiscardTileKey;
  captureInitialTiles();

  window.currentDiscardRecommendation.forEach(function(tileKey) {
    recordGameAction("DR", tileKey);
  });
  counts[selectedDiscardTileKey] -= 1;
  recordGameAction("Di", selectedDiscardTileKey);

  playerDiscardCount += 1;
    deferredKangTileKeys =
      deferredKangTileKeys.filter(function(deferredKey) {

      // Deferred NEWS remains deferred only while
      // all four winds are still present.
      if (deferredKey === "news") {
      return [
        "north",
        "east",
        "west",
        "south"
      ].every(function(tileKey) {
        return (counts[tileKey] || 0) >= 1;
      });
    }

    // A deferred Kang remains deferred only while
    // all four matching tiles are still present.
    return (counts[deferredKey] || 0) >= 4;
  });
  syncEscaleraAfterHandChange();
  syncSevenPairsAfterHandChange();
  protectedECTileKey = null;

  lockHandContext();

  phase = "game";
  hdMode = "current";

 gameAction = "draw";
 mahjongWatchBeforeDraw = false;
 lastDrawnTileKey = null;
 revisionReturnHDMode = "current";

  revisionTarget = null;
  correctingLastEntry = false;
  correctionTargetTileKey = null;
  correctionActionType = null;

  showHD();
  const actionIndex = gameTranscript.actions.length - 1;
  const recordedAction = gameTranscript.actions[actionIndex];

  if (
    recordedAction &&
    recordedAction.type === "Di" &&
    !gameTranscript.replaySteps.some(
      step => step.actionIndex === actionIndex
    )
  ) {
    const replayResult = evaluate17TE(
      MJC_STATE.getEngineInput()
    );

    const replayStructure =
      replayResult.structureState || replayResult;

    gameTranscript.replaySteps.push({
      type: "discard",
      actionIndex: actionIndex,
      tileKey: recordedAction.tileKey,
      structure: JSON.parse(JSON.stringify({
        completeBoxes: replayStructure.completeBoxes,
        developingBoxes: replayStructure.developingBoxes,
        halfEye: replayStructure.halfEye,
        reserves: replayStructure.reserves
      }))
    });
  }

}


function buildCoachingDiscardDisplay() {
  const result =
  evaluate17TE(
    MJC_STATE.getEngineInput()
  );

const structureState =
  result.structureState || result;

let html = "";

  /*
  ================================================
  Reserves — first
  ================================================
  */

  html +=
    '<div class="reserves-area">';

  if (
  !structureState.reserves ||
  structureState.reserves.length === 0
) {
  html +=
    '<span class="empty-note">None</span>';
} else {
  structureState.reserves.forEach(function(tileKey) {


      html +=
        '<button class="discard-tile" ' +
        'data-key="' + tileKey + '" ' +
        'onclick="selectDiscardTile(\'' +
        tileKey +
        '\', this)">' +
          renderCoachTile(tileKey) +
        '</button>';
    });
  }

  html += '</div>';

  /*
  ================================================
  Developing Boxes — actual boxes only
  ================================================
  */

  const activeBoxes = [
  ...structureState.developingBoxes,
  ...(structureState.halfEye || [])
];

  if (
  (escaleraMode &&
    escaleraBoxState.active &&
    escaleraBoxState.candidateTileKeys.length > 0) ||
  (sevenPairsMode &&
    sevenPairsBoxState.active &&
    sevenPairsBoxState.pairTileKeys.length > 0) ||
  activeBoxes.length > 0
) {
    html +=
      '<div class="developing-area">';

    if (
      escaleraMode &&
      escaleraBoxState.active &&
      escaleraBoxState.candidateTileKeys.length > 0
    ) {
      const escaleraBoxLabel =
        escaleraBoxState.complete
          ? "Escalera Box — Complete"
          : "Escalera Box";

      const escaleraTileHtml =
        escaleraBoxState.candidateTileKeys
          .map(function(tileKey) {
            return (
              '<button class="discard-tile" ' +
              'data-key="' + tileKey + '" ' +
              'onclick="selectDiscardTile(\'' +
              tileKey +
              '\', this)">' +
                renderCoachTile(tileKey) +
              '</button>'
            );
          })
          .join("");

      html +=
        '<div class="hand-section box-card developing-box escalera-box">' +
          '<div class="hand-section-title">' +
            escaleraBoxLabel +
          '</div>' +
          escaleraTileHtml +
        '</div>';
    }

if (
  sevenPairsMode &&
  sevenPairsBoxState.active &&
  sevenPairsBoxState.pairTileKeys.length > 0
) {
  const sevenPairsBoxLabel =
    sevenPairsBoxState.complete
      ? (
          ruleset === "filipino16"
            ? "Siete Pares Box — Complete"
            : "Seven Pairs Box — Complete"
        )
      : (
          ruleset === "filipino16"
            ? "Siete Pares Box"
            : "Seven Pairs Box"
        );

  const sevenPairsTileHtml =
  sevenPairsBoxState.pairTileKeys
    .map(function(tileKey) {
      const tileHtml =
        '<button class="discard-tile" ' +
        'data-key="' + tileKey + '" ' +
        'onclick="selectDiscardTile(\'' +
        tileKey +
        '\', this)">' +
          renderCoachTile(tileKey) +
        '</button>';

      return tileHtml + tileHtml;
    })
    .join("");

  html +=
    '<div class="hand-section box-card developing-box seven-pairs-box">' +
      '<div class="hand-section-title">' +
        sevenPairsBoxLabel +
      '</div>' +
      '<div class="discard-db-tile-row">' +
        sevenPairsTileHtml +
      '</div>' +
    '</div>';
}

    const firstActiveBoxNumber =
  structureState.completeBoxes.length + 1;

    activeBoxes.forEach(function(box, index) {
      const boxNumber =
        firstActiveBoxNumber + index;

      const tileHtml =
        box.tiles.map(function(tileKey) {
          return (
            '<button class="discard-tile" ' +
            'data-key="' + tileKey + '" ' +
            'onclick="selectDiscardTile(\'' +
            tileKey +
            '\', this)">' +
              renderCoachTile(tileKey) +
            '</button>'
          );
        }).join("");

      html +=
  '<div class="hand-section box-card developing-box">' +
    '<div class="hand-section-title">' +
      'DB' +
      boxNumber +
      ' — ' +
      getBoxTypeLabel(box.type) +
    '</div>' +
    '<div class="discard-db-tile-row">' +
      tileHtml +
    '</div>' +
  '</div>';
    });

    html += '</div>';
  }

  /*
  ================================================
  Complete Boxes — last
  ================================================
  */

  if (
  structureState.completeBoxes &&
  structureState.completeBoxes.length > 0
) {

    html +=
      '<div class="completed-area">';

structureState.completeBoxes.forEach(
  function(box) {

    const tileHtml =
  box.tiles.map(function(tileKey) {

    // Exposed Complete Boxes are locked.
    // Their tiles are visible but cannot be discarded.
    if (box.visibility === "exposed") {
      return (
        '<span class="discard-tile exposed-locked">' +
          renderCoachTile(tileKey) +
        '</span>'
      );
    }

    // Hidden Complete Box tiles remain discardable.
    return (
      '<button class="discard-tile" ' +
      'data-key="' + tileKey + '" ' +
      'onclick="selectDiscardTile(\'' +
      tileKey +
      '\', this)">' +
        renderCoachTile(tileKey) +
      '</button>'
    );
  }).join("");


        html +=
          '<div class="hand-section box-card complete-box">' +
            '<div class="hand-section-title">' +
              'CB' +
              box.boxId +
              ' — ' +
              box.type.charAt(0).toUpperCase() +
              box.type.slice(1) +
              (
                box.type === "eye"
                  ? ""
                  : " — " +
                    (
                      box.visibility === "exposed"
                        ? "Exposed"
                        : "Hidden"
                    )
              ) +
            '</div>' +
            tileHtml +
          '</div>';
      }
    );

    html += '</div>';
  }

  document.getElementById(
    "discardDisplay"
  ).innerHTML = html;

  selectedDiscardTileKey = null;


  document.getElementById(
    "discardMeta"
  ).textContent =
    "Select the tile you want to discard.";
}


function buildDiscardDisplay() {
  // v1.19.6 retained hot-fix:
  // The Discard Tile Screen must include every tile type currently in the hand, including Winds.
  // This function intentionally builds its own ordered group list instead of relying on any
  // Game On display simplification rules.
  const groupMap = {
    chars: { title: "Chars", keys: ["char1","char2","char3","char4","char5","char6","char7","char8","char9"] },
    bams: { title: "Bams", keys: ["bam1","bam2","bam3","bam4","bam5","bam6","bam7","bam8","bam9"] },
    dots: { title: "Dots", keys: ["dot1","dot2","dot3","dot4","dot5","dot6","dot7","dot8","dot9"] },
    winds: { title: "Winds", keys: ["east","south","west","north"] },
    dragons: { title: "Dragons", keys: ["red","green","white"] }
  };

  const suitGroups = [displayOrder.firstSuit, displayOrder.secondSuit, displayOrder.thirdSuit]
    .map(function(groupName) { return groupMap[groupName]; });

  const honorGroups = displayOrder.honorsOrder === "dragonsFirst"
    ? [groupMap.dragons, groupMap.winds]
    : [groupMap.winds, groupMap.dragons];

  const groups = suitGroups.concat(honorGroups);
  let html = "";

  for (const group of groups) {
    let groupHtml = "";

    for (const key of group.keys) {
      const tileCount = counts[key] || 0;
      for (let i = 0; i < tileCount; i++) {
        groupHtml += '<button class="discard-tile" data-key="' + key + '" onclick="selectDiscardTile(\'' + key + '\')">' +
          tileLabels[key] +
          '</button>';
      }
    }

    if (groupHtml !== "") {
      html += '<div class="hand-section">';
      html += '<div class="hand-section-title">' + group.title + '</div>';
      html += groupHtml;
      html += '</div>';
    }
  }

  document.getElementById("discardDisplay").innerHTML =
    html || '<span class="empty-note">No tiles available to discard.</span>';

  selectedDiscardTileKey = null;
  
  document.getElementById("discardMeta").textContent =
  "Select the tile you want to discard.";
}

function cancelDiscard() {
  if (correctingLastEntry && cleCancelState) {
    cancelDraw();
    return;
  }

  showHD();
}

function showInsightPlaceholder() {
  window.alert(
    "Insight is coming soon.\n\nIt will provide discard recommendations based on your current hand structure."
  );
}


function trimCorrectedReplaySteps() {
  const actionCount = gameTranscript.actions.length;
  gameTranscript.replaySteps = gameTranscript.replaySteps.filter(
    step => step.type === "starting" ||
      (Number.isInteger(step.actionIndex) && step.actionIndex < actionCount)
  );
}

function correctLastEntry() {
  if (!lastActionSnapshot || !lastActionType) return;

  const action = lastActionType;
  const targetKey = lastActionTileKey;
  const snapshot = lastActionSnapshot;

    cleCancelState = {
    currentState: makeSnapshot(),
    lastActionSnapshot: lastActionSnapshot,
    lastActionType: lastActionType,
    lastActionTileKey: lastActionTileKey,
    transcriptActions: JSON.parse(
      JSON.stringify(gameTranscript.actions)
    ),
    transcriptReplaySteps: JSON.parse(
      JSON.stringify(gameTranscript.replaySteps)
    )
  };

  restoreSnapshot(snapshot);
  lastActionSnapshot = null;
  lastActionType = null;
  lastActionTileKey = null;
  correctingLastEntry = true;
  correctionTargetTileKey = targetKey;
  correctionActionType = action;

  if (action === "draw") {
  gameTranscript.actions.pop(); // D
  trimCorrectedReplaySteps();
  showToast("Correct the last draw entry. Red shows the previous entry.");
  openDrawScreen();

} else if (action === "claim") {
  gameTranscript.actions.pop(); // Remove previous claim
  trimCorrectedReplaySteps();
  showToast("Correct the last claim entry. Red shows the previous entry.");
  openDrawScreen();

} else if (action === "discard") {
gameTranscript.actions.pop(); // Remove previous discard

while (
  gameTranscript.actions.length > 0 &&
  gameTranscript.actions[
    gameTranscript.actions.length - 1
  ].type === "DR"
) {
  gameTranscript.actions.pop();
}

  trimCorrectedReplaySteps();
  showToast("Correct the last discard entry. Red shows the previous entry.");
  openDiscardScreen();
}
}

function applyCorrectionHighlight(action) {
  document.querySelectorAll(".correction-target").forEach(function(tile) {
    tile.classList.remove("correction-target");
  });

  if (!correctingLastEntry || correctionActionType !== action || !correctionTargetTileKey) return;

  if (action === "draw" || action === "claim") {
  const tile = document.getElementById(
    "draw-tile-" + correctionTargetTileKey
  );

  if (tile) {
    tile.classList.add("correction-target");
  }
}

  if (action === "discard") {
    const tile = document.querySelector('.discard-tile[data-key="' + correctionTargetTileKey + '"]');
    if (tile) tile.classList.add("correction-target");
  }
}
