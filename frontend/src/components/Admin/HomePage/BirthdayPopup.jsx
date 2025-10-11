import React, { useEffect, useRef, useState } from "react";
import useStyles from "./birthdayPopupStyle";
import moment from "moment";
import { getDataBirthday } from "@services/apis/homePage";
import { getUserInfoAruze } from "@commons/storage";

const PAGE_SIZE = 10;

const BirthdayPopup = ({ month = new Date().getMonth() + 1, onClose }) => {
  const classes = useStyles();

  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const scRef = useRef(null);

  const today = moment().format("MM-DD");
  const loginUid = getUserInfoAruze()?.uid?.toString();

  const getMeta = (item) => {
    const unit = item?.department?.name || "";
    const dateStr = item?.birthday ? moment(item.birthday).format("DD/MM") : "";
    return [unit, dateStr].filter(Boolean).join(" – ");
  };

  const fetchData = async (pageNum = 1) => {
    setLoading(true);
    try {
      const res = await getDataBirthday({
        params: { page: pageNum, limit: PAGE_SIZE, month },
      });
      if (res?.data?.result?.RESULT === "SUCCESS") {
        const records = res?.data?.result?.DATA?.records || [];
        if (records.length < PAGE_SIZE) setHasMore(false);
        setData((prev) => (pageNum === 1 ? records : [...prev, ...records]));
      }
    } catch (err) {
      console.error("Fetch birthday error", err);
    } finally {
      setLoading(false);
    }
  };

  // nạp 10 bản ghi ban đầu
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchData(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  // infinite scroll khi gần đáy
  useEffect(() => {
    const sc = scRef.current;
    if (!sc) return;

    const onScroll = () => {
      if (loading || !hasMore) return;
      const nearBottom = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 100;
      if (nearBottom) {
        setPage((prev) => {
          const next = prev + 1;
          fetchData(next);
          return next;
        });
      }
    };
    sc.addEventListener("scroll", onScroll);
    return () => sc.removeEventListener("scroll", onScroll);
  }, [loading, hasMore]);

  // kickstart: nếu chưa overflow, lăn chuột/vuốt xuống sẽ nạp thêm để tạo overflow
  useEffect(() => {
    const sc = scRef.current;
    if (!sc) return;

    const tryKickstart = () => {
      if (loading || !hasMore) return;
      const noOverflow = sc.scrollHeight <= sc.clientHeight + 1;
      if (noOverflow) {
        setPage((prev) => {
          const next = prev + 1;
          fetchData(next);
          return next;
        });
      }
    };

    const onWheel = (e) => {
      if (e.deltaY > 0) tryKickstart();
    };

    let touchStartY = 0;
    const onTouchStart = (e) => (touchStartY = e.touches?.[0]?.clientY ?? 0);
    const onTouchMove = (e) => {
      const y = e.touches?.[0]?.clientY ?? 0;
      if (touchStartY - y > 0) tryKickstart(); // vuốt lên nội dung => cuộn xuống
    };

    sc.addEventListener("wheel", onWheel, { passive: true });
    sc.addEventListener("touchstart", onTouchStart, { passive: true });
    sc.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      sc.removeEventListener("wheel", onWheel);
      sc.removeEventListener("touchstart", onTouchStart);
      sc.removeEventListener("touchmove", onTouchMove);
    };
  }, [loading, hasMore]);

  return (
    <div className={classes.popupContainer}>
      {/* Header */}
      <div className={classes.header}>
        <div className={classes.heading3}>Sinh nhật trong tháng {month}</div>
        <div className={classes.closeBtn} onClick={onClose} role="button" tabIndex={0}>
          <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" fill="none">
            <path d="M21.9999 8.00006L8 22M7.99994 8L21.9999 21.9999" stroke="#151515" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Content (fixed-size scroll area) */}
      <div ref={scRef} className={classes.contentContainer}>
        <div className={classes.content}>
          {loading && data.length === 0 ? (
            <div className={classes.loadingText}>Đang tải dữ liệu...</div>
          ) : (
            data.map((item, idx) => {
              const isLogin = item?.code?.toString() === loginUid;
              const isToday = moment(item?.birthday).format("MM-DD") === today;
              return (
                <div className={classes.birthdayItem} key={`${item?.uid || idx}-${item?.code || idx}`}>
                  <div className={classes.imgIcon}>
                    <img src={item?.avatar || "Ellipse 5.png"} alt={item?.name || "avatar"} />
                  </div>

                  <div className={classes.infoContainer}>
                    <div className={classes.infoStack}>
                      <div className={classes.userName} title={item?.name}>
                        {item?.name} {isLogin && "(Bạn)"}
                      </div>
                      <div className={classes.metaLine}>{getMeta(item)}</div>
                    </div>

                    {!isLogin && isToday ? (
                      <button className={classes.button} type="button">
                        Gửi lời chúc
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {loading && data.length > 0 && (
          <div className={classes.loadingText} style={{ padding: 12 }}>
            Đang tải thêm…
          </div>
        )}
      </div>
    </div>
  );
};

export default BirthdayPopup;
