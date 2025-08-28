import React, { useEffect, useState } from 'react';
import './index.scss';
import PageComponent from '@helpers/PageComponent';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import { getUserInfoAruze } from '@commons/storage';
import { actionShowVideosList } from '@services/actions/videos';
import { useDispatch, useSelector } from 'react-redux';
import { LoadingHelper } from '@helpers/index';
import icons from '@assets/icon';
import ContentCardMeta from '@newCommon/ContentCardMeta';
import Button from '@newCommon/Button';
import VideoDetail from '../VideosDetail';

const VideosList = () => {
    const { isTablet } = useGetWindowSize();
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    const [page, setPage] = useState(1);
    const [isOpenDetailVideo, setOpenDetaiVideo] = useState(false);
    const [videoInfo, setVideoInfo] = useState('');
    const listVideos = useSelector((store) => store.videos.listVideos);
    const totalVideos = useSelector((store) => store.videos.totalVideos);
    const loading = useSelector((store) => store.videos.status.isLoading);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = (isLoadMore = false) => {
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    limit: 10,
                    page: isLoadMore ? page + 1 : page,
                    filter_conditions: {
                        video_news: true,
                    },
                },
            },
        };
        dispatch(actionShowVideosList(payload));
    };

    const componentConfig = {
        componentSz: {
            width: '306px',
            height: '312px',
        },
        imageSz: {
            width: '306px',
            height: '204px',
        },
        titleSz: '16px',
        summarySz: '14px',
    };

    const tabletConfig = {
        componentSz: {
            width: '200px',
            height: '247px',
        },
        imageSz: {
            width: '200px',
            height: '133px',
        },
        titleSz: '16px',
        summarySz: '14px',
    };

    const handleClickLoadMore = () => {
        setPage((page) => page + 1);
        fetchData(true);
    };

    const onClickDetailVideo = (video) => {
        setOpenDetaiVideo(true);
        setVideoInfo(video);
    };

    const configSize = isTablet ? tabletConfig : componentConfig;

    return (
        <PageComponent showAll paddingX={isTablet ? '0 24px' : '0 159px 0 153px'}>
            <LoadingHelper openDialog={loading} />
            <div className='video-container' style={{ marginTop: '65px' }}>
                <span className='title-page'>Video EWH</span>
                <div className='video-grid'>
                    {listVideos?.length > 0 &&
                        listVideos.map((item) => (
                            <div
                                key={item.id}
                                className='video-item'
                                style={{
                                    width: configSize.componentSz.width,
                                    height: configSize.componentSz.height,
                                }}
                            >
                                <div
                                    className='video-avata'
                                    onClick={() => {
                                        onClickDetailVideo(item);
                                    }}
                                >
                                    <img src={item.avatar} alt='video.image' />
                                    <img className='play-button' src={icons.newBtnPlayVideo} />
                                </div>
                                <span className='video-summary' title={item.summary}>
                                    {item.summary}
                                </span>

                                <ContentCardMeta
                                    authorName={item?.author?.name}
                                    views={item.count_view}
                                    likes={item.count_liked}
                                    comments={item.count_comment}
                                    appendStyle='appendStyle'
                                />
                            </div>
                        ))}
                </div>
                {totalVideos > 0 && totalVideos > listVideos.length && (
                    <div className='btn-container-video'>
                        <Button
                            style={{
                                backgroundColor: '#005FAF',
                                borderRadius: 50,
                            }}
                            onClick={handleClickLoadMore}
                        >
                            Xem tiếp
                        </Button>
                    </div>
                )}
                {isOpenDetailVideo && (
                    <VideoDetail videoInfo={videoInfo} onClose={() => setOpenDetaiVideo(false)} />
                )}
            </div>
        </PageComponent>
    );
};

export default VideosList;
