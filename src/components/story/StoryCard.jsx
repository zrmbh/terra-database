import CharacterTags from './CharacterTags.jsx';

/**
 * 活动故事摘要卡片（SideStory / 插曲 / 故事集）
 * 用于国家页的「该地区的故事」区块，样式复用主线章节卡片。
 */
export default function StoryCard({ story }) {
  return (
    <article className="chapter-card">
      <div className="chapter-card__top">
        <div className="chapter-card__heading">
          <span className="chapter-card__index">{story.kind === 'collection' ? 'STORY COLLECTION' : 'SIDE STORY'}</span>
          <h3 className="chapter-card__title">{story.name}</h3>
        </div>
        <span className="chapter-card__en">{story.category}</span>
      </div>

      <p className="chapter-card__summary">{story.summary}</p>

      <details className="chapter-details">
        <summary>展开核心剧情 · 关键人物 · 场景</summary>
        <div className="chapter-card__plot">
          {story.plot.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        {story.characters.length ? (
          <div className="chapter-card__meta">
            <span className="chapter-card__meta-label">关键人物</span>
            <CharacterTags names={story.characters} />
          </div>
        ) : null}

        {story.scenes.length ? (
          <div className="chapter-card__meta">
            <span className="chapter-card__meta-label">场景标签</span>
            <div className="tag-row">
              {story.scenes.map((name) => (
                <span key={name} className="tag tag--muted">
                  {name}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <div className="chapter-card__source">
          摘要来源：
          <a href={story.sourceUrl} target="_blank" rel="noreferrer noopener">
            {story.sourceFile}
          </a>
          （社区整理 · 非官方原文）
        </div>
      </details>
    </article>
  );
}
