import type {
  ComicBackgroundKey,
  ComicCharacterKey,
  ComicExpression,
  ComicPose,
} from '../../types/comic';
import { ComicBackground } from './ComicBackgrounds';
import { ComicCharacterAvatar } from './ComicCharacters';

export interface ComicSceneActorSpec {
  character: ComicCharacterKey;
  expression: ComicExpression;
  pose: ComicPose;
  className: string;
  flipX?: boolean;
}

export interface ComicSceneDefinition {
  sceneKey: string;
  label: string;
  background: ComicBackgroundKey;
  actors: ComicSceneActorSpec[];
  defaultSoundText?: string;
}

export interface ComicSceneRendererProps {
  scene: ComicSceneDefinition;
  /** Optional expression override when reacting to student answers */
  reactionExpression?: ComicExpression;
  speakerHighlight?: ComicCharacterKey | null;
  compact?: boolean;
}

export function ComicSceneRenderer({
  scene,
  reactionExpression,
  speakerHighlight,
  compact = false,
}: ComicSceneRendererProps) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border-2 border-slate-900/15 bg-sky-50 ${
        compact ? 'aspect-[16/9]' : 'aspect-[16/10] sm:aspect-[16/9]'
      }`}
    >
      <ComicBackground background={scene.background} className="w-full h-full object-cover" />
      {/* Characters grounded cleanly along the bottom edge */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-around px-3 sm:px-8 pb-0.5 sm:pb-1">
        {scene.actors.map((actor, idx) => {
          const expr = reactionExpression ?? actor.expression;
          const isSpeaking = speakerHighlight === actor.character;
          return (
            <div
              key={`${actor.character}-${idx}`}
              className={`flex flex-col items-center ${
                isSpeaking ? 'drop-shadow-[0_4px_10px_rgba(37,99,235,0.35)]' : ''
              }`}
            >
              <ComicCharacterAvatar
                character={actor.character}
                expression={expr}
                pose={actor.pose}
                flipX={actor.flipX}
                className={compact ? 'w-12 h-14' : actor.className}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
