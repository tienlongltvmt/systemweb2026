import React from 'react';
import './index.scss';

export default function ContentCardText({ title, summary, titleConfig, summaryConfig }) {
    return (
        <div className='content-card-text'>
            <h6
                className='content-card-text__title'
                style={{
                    width: titleConfig.width,
                    height: titleConfig.height,
                }}
            >
                {title}
            </h6>

            {summary && (
                <p
                    className='content-card-text__summary'
                    style={{
                        width: summaryConfig.width,
                        height: summaryConfig.height,
                    }}
                >
                    {summary}
                </p>
            )}
        </div>
    );
}
