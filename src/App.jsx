import { useImposterGame } from './hooks/useImposterGame';
import { HomeScreen } from './components/HomeScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { WordRevealScreen } from './components/WordRevealScreen';
import { ChatScreen } from './components/ChatScreen';
import { VotingScreen } from './components/VotingScreen';
import { ResultScreen } from './components/ResultScreen';

export default function App() {
  const {
    status,
    error,
    clearError,
    isHost,
    myId,
    gameState,
    myAssignment,
    myVote,
    createRoom,
    joinRoom,
    leaveRoom,
    updateSettings,
    kickPlayer,
    startRound,
    setReady,
    startChat,
    sendMessage,
    startVoting,
    submitVote,
    revealResultNow,
    returnToLobby,
  } = useImposterGame();

  if (!gameState) {
    return (
      <HomeScreen
        status={status}
        error={error}
        onClearError={clearError}
        onCreateRoom={createRoom}
        onJoinRoom={joinRoom}
      />
    );
  }

  switch (gameState.phase) {
    case 'lobby':
      return (
        <LobbyScreen
          gameState={gameState}
          isHost={isHost}
          myId={myId}
          error={error}
          onUpdateSettings={updateSettings}
          onKickPlayer={kickPlayer}
          onStartGame={startRound}
          onLeave={leaveRoom}
        />
      );
    case 'reveal':
      return (
        <WordRevealScreen
          gameState={gameState}
          assignment={myAssignment}
          isHost={isHost}
          myId={myId}
          onSetReady={setReady}
          onStartChat={startChat}
        />
      );
    case 'chat':
      return (
        <ChatScreen
          gameState={gameState}
          assignment={myAssignment}
          isHost={isHost}
          myId={myId}
          onSendMessage={sendMessage}
          onStartVoting={startVoting}
        />
      );
    case 'voting':
      return (
        <VotingScreen
          gameState={gameState}
          isHost={isHost}
          myId={myId}
          myVote={myVote}
          onSubmitVote={submitVote}
          onRevealResultNow={revealResultNow}
        />
      );
    case 'result':
      return (
        <ResultScreen
          gameState={gameState}
          isHost={isHost}
          onPlayAgain={startRound}
          onReturnToLobby={returnToLobby}
        />
      );
    default:
      return null;
  }
}
