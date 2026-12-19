import { useCallback, useState } from 'react';
import { AtlasModal } from './components/AtlasModal';
import { CustomizeModal } from './components/CustomizeModal';
import { GameBoard } from './components/GameBoard';
import { GameModal } from './components/GameModal';
import { TitleScreen } from './components/TitleScreen';
import { soundEngine } from './game/audio';
import {
  getDifficultyConfig,
  loadCustomization,
  loadSavedDifficulty,
  saveCustomization,
  saveDifficulty,
} from './game/customization';
import {
  createInitialBoard,
  hasAnyValidAction,
  loadRecords,
  nextTileId,
  pickNextTier,
  saveRecords,
  spawnTileAtRandomEmpty,
} from './game/engine';
import {
  CustomizationSettings,
  DifficultyId,
  EffectId,
  GameState,
  MAX_TIER,
  PersistedRecords,
  PlatformId,
  SkinId,
  TileData,
} from './game/types';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [records, setRecords] = useState<PersistedRecords>(() => loadRecords());
  const [difficultyId, setDifficultyId] = useState<DifficultyId>(() => loadSavedDifficulty());
  const [customization, setCustomization] = useState<CustomizationSettings>(() => loadCustomization());
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());

  const [atlasOpen, setAtlasOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const activeDifficulty = getDifficultyConfig(difficultyId);

  const [board, setBoard] = useState<(TileData | null)[]>(() =>
    createInitialBoard(getDifficultyConfig(loadSavedDifficulty()))
  );
  const [score, setScore] = useState<number>(0);
  const [maxTierInRun, setMaxTierInRun] = useState<number>(2);
  const [mergesCount, setMergesCount] = useState<number>(0);
  const [nextTier, setNextTier] = useState<number>(1);
  const [hasWonRun, setHasWonRun] = useState<boolean>(false);

  const syncRecords = useCallback((newScore: number, newTier: number, addMerge: boolean) => {
    setRecords((prev) => {
      const hasDiscovered = prev.discoveredTiers.includes(newTier);
      const updatedDiscovered = hasDiscovered
        ? prev.discoveredTiers
        : [...prev.discoveredTiers, newTier];

      const updated: PersistedRecords = {
        bestScore: Math.max(prev.bestScore, newScore),
        bestTier: Math.max(prev.bestTier, newTier),
        totalMerges: prev.totalMerges + (addMerge ? 1 : 0),
        discoveredTiers: updatedDiscovered,
      };
      saveRecords(updated);
      return updated;
    });
  }, []);

  const handleSelectDifficulty = useCallback((id: DifficultyId) => {
    setDifficultyId(id);
    saveDifficulty(id);
  }, []);

  const startNewGame = useCallback(() => {
    const diff = getDifficultyConfig(difficultyId);
    const freshBoard = createInitialBoard(diff);
    let highestInitial = 2;
    for (const t of freshBoard) {
      if (t && t.tier > highestInitial) highestInitial = t.tier;
    }

    setBoard(freshBoard);
    setScore(0);
    setMaxTierInRun(highestInitial);
    setMergesCount(0);
    setNextTier(pickNextTier(highestInitial, diff.tierBoost));
    setHasWonRun(false);
    setGameState('PLAYING');
    soundEngine.playSpawn();
  }, [difficultyId]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !soundEngine.isMuted();
    soundEngine.setMuted(nextMuted);
    setIsMuted(nextMuted);
  }, []);

  const handleApplyBoardChange = useCallback(
    (
      updatedBoard: (TileData | null)[],
      pointsEarned: number,
      mergedTier?: number,
      didMerge?: boolean
    ) => {
      let workingBoard = updatedBoard;
      const newMaxTier = mergedTier ? Math.max(maxTierInRun, mergedTier) : maxTierInRun;

      const shouldSpawn = didMerge ? activeDifficulty.spawnOnMerge : activeDifficulty.spawnOnMove;
      if (shouldSpawn) {
        const spawnRes = spawnTileAtRandomEmpty(workingBoard, nextTier);
        workingBoard = spawnRes.board;
        setNextTier(pickNextTier(newMaxTier, activeDifficulty.tierBoost));
      }

      const newScore = score + pointsEarned;
      setBoard(workingBoard);
      setScore(newScore);
      if (mergedTier) setMaxTierInRun(newMaxTier);
      if (didMerge) setMergesCount((c) => c + 1);

      syncRecords(newScore, newMaxTier, Boolean(didMerge));

      if (!hasWonRun && mergedTier === MAX_TIER) {
        setHasWonRun(true);
        soundEngine.playVictory();
        setGameState('VICTORY');
        return;
      }

      if (!hasAnyValidAction(workingBoard)) {
        soundEngine.playGameOver();
        setGameState('GAME_OVER');
      }
    },
    [
      activeDifficulty.spawnOnMerge,
      activeDifficulty.spawnOnMove,
      activeDifficulty.tierBoost,
      hasWonRun,
      maxTierInRun,
      nextTier,
      score,
      syncRecords,
    ]
  );

  const handleSpawnNextAt = useCallback(
    (targetIndex?: number): boolean => {
      let workingBoard = [...board];
      if (typeof targetIndex === 'number') {
        if (workingBoard[targetIndex] !== null) return false;
        workingBoard[targetIndex] = {
          id: nextTileId(),
          tier: nextTier,
          animState: 'spawn',
        };
      } else {
        const spawnRes = spawnTileAtRandomEmpty(workingBoard, nextTier);
        if (spawnRes.spawnedIndex === null) return false;
        workingBoard = spawnRes.board;
      }

      soundEngine.playSpawn();
      setBoard(workingBoard);
      setNextTier(pickNextTier(maxTierInRun, activeDifficulty.tierBoost));

      if (!hasAnyValidAction(workingBoard)) {
        soundEngine.playGameOver();
        setGameState('GAME_OVER');
      }
      return true;
    },
    [activeDifficulty.tierBoost, board, maxTierInRun, nextTier]
  );

  const updateCustomization = useCallback((updater: (prev: CustomizationSettings) => CustomizationSettings) => {
    setCustomization((prev) => {
      const next = updater(prev);
      saveCustomization(next);
      return next;
    });
  }, []);

  const handleSetFacetSkin = useCallback(
    (tier: number, skin: SkinId) => {
      updateCustomization((prev) => ({
        ...prev,
        facetSkins: { ...prev.facetSkins, [tier]: skin },
      }));
    },
    [updateCustomization]
  );

  const handleSetGlobalSkin = useCallback(
    (skin: SkinId) => {
      updateCustomization((prev) => ({
        ...prev,
        defaultSkin: skin,
        facetSkins: {},
      }));
    },
    [updateCustomization]
  );

  const handleSetPlatform = useCallback(
    (platform: PlatformId) => {
      updateCustomization((prev) => ({ ...prev, platform }));
    },
    [updateCustomization]
  );

  const handleSetEffect = useCallback(
    (effect: EffectId) => {
      updateCustomization((prev) => ({ ...prev, effect }));
    },
    [updateCustomization]
  );

  const hasOverlayModal = atlasOpen || customizeOpen || gameState !== 'PLAYING';

  return (
    <>
      {gameState === 'TITLE_MENU' ? (
        <TitleScreen
          bestScore={records.bestScore}
          bestTier={records.bestTier}
          discoveredCount={records.discoveredTiers.length}
          difficulty={difficultyId}
          isMuted={isMuted}
          hasModalOpen={atlasOpen || customizeOpen}
          onSelectDifficulty={handleSelectDifficulty}
          onOpenAtlas={() => setAtlasOpen(true)}
          onOpenCustomize={() => setCustomizeOpen(true)}
          onToggleMute={handleToggleMute}
          onStart={startNewGame}
        />
      ) : (
        <>
          <GameBoard
            board={board}
            difficulty={activeDifficulty}
            customization={customization}
            discoveredCount={records.discoveredTiers.length}
            nextTier={nextTier}
            score={score}
            bestScore={records.bestScore}
            maxTierReached={maxTierInRun}
            isMuted={isMuted}
            isInteractive={!hasOverlayModal}
            onToggleMute={handleToggleMute}
            onOpenAtlas={() => setAtlasOpen(true)}
            onOpenCustomize={() => setCustomizeOpen(true)}
            onPause={() =>
              setGameState((prev) =>
                prev === 'PAUSED' ? 'PLAYING' : prev === 'PLAYING' ? 'PAUSED' : prev
              )
            }
            onRestart={startNewGame}
            onApplyBoardChange={handleApplyBoardChange}
            onSpawnNextAt={handleSpawnNextAt}
          />

          {gameState !== 'PLAYING' && (
            <GameModal
              mode={gameState}
              score={score}
              bestScore={records.bestScore}
              maxTier={maxTierInRun}
              mergesCount={mergesCount}
              discoveredCount={records.discoveredTiers.length}
              difficultyName={activeDifficulty.name}
              skin={customization.facetSkins[maxTierInRun] ?? customization.defaultSkin}
              onResume={gameState === 'PAUSED' ? () => setGameState('PLAYING') : undefined}
              onContinueEndless={gameState === 'VICTORY' ? () => setGameState('PLAYING') : undefined}
              onRestart={startNewGame}
              onExitToMenu={() => setGameState('TITLE_MENU')}
            />
          )}
        </>
      )}

      {atlasOpen && (
        <AtlasModal
          discoveredTiers={records.discoveredTiers}
          customization={customization}
          onSetFacetSkin={handleSetFacetSkin}
          onSetGlobalSkin={handleSetGlobalSkin}
          onClose={() => setAtlasOpen(false)}
        />
      )}

      {customizeOpen && (
        <CustomizeModal
          customization={customization}
          onChangePlatform={handleSetPlatform}
          onChangeEffect={handleSetEffect}
          onChangeGlobalSkin={handleSetGlobalSkin}
          onClose={() => setCustomizeOpen(false)}
        />
      )}
    </>
  );
}
