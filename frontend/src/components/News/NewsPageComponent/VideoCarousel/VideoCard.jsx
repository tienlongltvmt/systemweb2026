import React from 'react';
import './index.scss';

const VideoCard = ({ video }) => {
    return (
        <div className='video-card'>
            <div className='thumbnail-wrapper'>
                <img src={video.thumbnail} alt={video.title} className='thumbnail' />
                <div className='play-icon'>▶</div>
            </div>
            <h3 className='video-title'>{video.title}</h3>
            <div className='video-meta'>
                <img src={video.authorAvatar} alt='avatar' className='avatar' />
                <span>{video.author}</span>
                <span>👁 {video.views}</span>
                <span>❤️ {video.likes}</span>
            </div>
        </div>
    );
};

export default VideoCard;
