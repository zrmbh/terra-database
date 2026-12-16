import { Link } from 'react-router-dom';
import { resolveCharacter } from '../../utils/storyCharacters.js';

/**
 * 关键人物标签组
 * - 已实装为干员的：青色实线标签 + ◆，点击跳转到该干员的个体档案；
 * - 剧情人物（未实装）：灰色虚线标签 + ◇，不可点击。
 */
export default function CharacterTags({ names, showLegend = true }) {
  if (!names || !names.length) return null;

  return (
    <>
      {showLegend ? (
        <div className="character-legend" aria-hidden="true">
          <span className="character-legend__item character-legend__item--op">◆ 已实装干员 · 点击查看档案</span>
          <span className="character-legend__item character-legend__item--npc">◇ 剧情人物（未作为干员实装）</span>
        </div>
      ) : null}
      <div className="tag-row">
        {names.map((raw, index) => {
          const { name, operator } = resolveCharacter(raw);
          if (operator) {
            return (
              <Link
                key={`${name}-${index}`}
                to={`/operators/${operator.id}`}
                className="char-tag char-tag--op"
                title={`已实装干员 · 点击查看「${operator.name}」的档案`}
              >
                {name}
              </Link>
            );
          }
          return (
            <span key={`${name}-${index}`} className="char-tag char-tag--npc" title="剧情人物（未作为干员实装）">
              {name}
            </span>
          );
        })}
      </div>
    </>
  );
}
