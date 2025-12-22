import React, { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import SwiperCore, { Pagination } from 'swiper';
import 'swiper/swiper-bundle.css';
import './index.scss';
import ContentCardMeta from '@newCommon/ContentCardMeta';
import icons from '@assets/icon';
import VideoDetail from '@components/News/Videos/VideosDetail';
import { images } from '@assets/index';

SwiperCore.use([Pagination]);

const VideoCarousel = ({ data }) => {
    const [isOpenDetailVideo, setOpenDetaiVideo] = useState(false);
    const [videoInfo, setVideoInfo] = useState('');

    const onClickDetailVideo = (video) => {
        setOpenDetaiVideo(true);
        setVideoInfo(video);
    };

    return (
        <div className='video-carousel-wrapper'>
            <div className='video-carousel-header'>
                <h2 className='video-carousel-title'>Video EWG</h2>
                {data?.length > 2 && (
                    <a href='/news/videos' className='view-all'>
                        Xem tất cả
                        <img src={icons.iconArrowRight} />
                    </a>
                )}
            </div>

            <Swiper
                spaceBetween={24}
                slidesPerView={2.5}
                pagination={{ clickable: true }}
                breakpoints={{
                    0: { slidesPerView: 1 }, // Mobile
                    600: { slidesPerView: 1.5 }, // Small tablet
                    768: { slidesPerView: 2 }, // Tablet
                    1024: { slidesPerView: 2.6 }, // Desktop
                }}
                className='video-swiper'
            >
                {data?.length > 0 &&
                    data.map((video) => (
                        <SwiperSlide key={video.id}>
                            <div className='video-card'>
                                <div
                                    className='video-thumbnail'
                                    onClick={() => {
                                        onClickDetailVideo(video);
                                    }}
                                >
                                    <img
                                        src={video.avatar}
                                        alt={video.id}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = images.noImage;
                                        }}
                                    />
                                    <img className='play-button' src={icons.newBtnPlayVideo} />
                                </div>
                                <h3 className='video-title' title={video.name} onClick={() => {
                                        onClickDetailVideo(video);
                                    }}>
                                    <span className="video-title__text">{video.name}</span>
                                </h3>

                                <ContentCardMeta
                                    authorName={video.author.name}
                                    views={video.count_view}
                                    likes={video.count_liked}
                                    comments={video.count_comment}
                                />
                            </div>
                        </SwiperSlide>
                    ))}
            </Swiper>

            {isOpenDetailVideo && (
                <VideoDetail videoInfo={videoInfo} onClose={() => setOpenDetaiVideo(false)} open={true} />
            )}
        </div>
    );
};

export default VideoCarousel;
