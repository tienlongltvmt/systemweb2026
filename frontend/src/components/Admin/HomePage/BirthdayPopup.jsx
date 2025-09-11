import React, { useState, useEffect } from "react";
import useStyles from "./birthdayPopupStyle";
import moment from "moment";
import { getDataBirthday } from "@services/apis/homePage";
import { getUserInfoAruze } from "@commons/storage";

const BirthdayPopup = ({ month = new Date().getMonth() + 1, onClose }) => {
  const classes = useStyles();

  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const today = moment().format("MM-DD");
  const loginUid = getUserInfoAruze()?.uid?.toString();

  // sort giống ngoài
  const sortRecords = (records) => {
    return records.sort((a, b) => {
      const aDate = moment(a.birthday, "YYYY-MM-DD").format("MM-DD");
      const bDate = moment(b.birthday, "YYYY-MM-DD").format("MM-DD");

      if (aDate === today && bDate !== today) return -1;
      if (bDate === today && aDate !== today) return 1;

      if (aDate >= today && bDate < today) return -1;
      if (bDate >= today && aDate < today) return 1;

      return aDate.localeCompare(bDate);
    });
  };

  // fetch API
  const fetchData = async (pageNum = 1) => {
    setLoading(true);
    try {
      const res = await getDataBirthday({
        params: {
          page: pageNum,
          limit: 10,
          filter_conditions: { month_birthday: month },
        },
      });

      if (res?.data?.result?.RESULT === "SUCCESS") {
        let records = res?.data?.result?.DATA?.records || [];
        records = sortRecords(records);

        if (records.length < 10) setHasMore(false);

        if (pageNum === 1) {
          setData(records);
        } else {
          setData((prev) => [...prev, ...records]);
        }
      }
    } catch (err) {
      console.error("Fetch birthday error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(1);
  }, [month]);
  const scRef = React.useRef(null);
  const loadMore = async () => {
  if (!hasMore || loading) return;
  const sc = scRef.current;
  const prevBottom = sc.scrollHeight - sc.scrollTop; // khoảng cách tới đáy

  const nextPage = page + 1;
  setPage(nextPage);
  await fetchData(nextPage);

  // khôi phục vị trí so với đáy
  requestAnimationFrame(() => {
    sc.scrollTop = sc.scrollHeight - prevBottom;
  });
};

  return (
    <div className={classes.popupContainer}>
      {/* Header */}
      <div className={classes.header}>
        <div className={classes.heading3}>Sinh nhật trong tháng {month}</div>
        <div className={classes.closeBtn} onClick={onClose}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            viewBox="0 0 30 30"
            fill="none"
          >
            <path
              d="M21.9999 8.00006L8 22M7.99994 8L21.9999 21.9999"
              stroke="#151515"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Content */}
      <div ref={scRef} className={classes.contentContainer}>
        <div className={classes.content}>
          {loading && data.length === 0 ? (
            <div className={classes.loadingText}>Đang tải dữ liệu...</div>
          ) : (
            data.map((item, idx) => {
              const isLogin = item.code?.toString() === loginUid;
              const isToday =
                moment(item.birthday).format("MM-DD") === today;

              return (
                <div className={classes.birthdayItem} key={idx}>
                  <div className={classes.imgIcon}>
                    <img src={item.avatar || "Ellipse 5.png"} alt="" />
                  </div>
                  <div className={classes.infoContainer}>
                    <div className={classes.infoItem}>
                      <div className={classes.userName}>
                        {item.name} {isLogin && "(Bạn)"}
                      </div>
                      <div>{moment(item.birthday).format("DD/MM")}</div>
                    </div>

                    {/* Rule: user login hôm nay → không hiện nút */}
                    {!isLogin && isToday ? (
                      <div className={classes.button}>
                        <div className={classes.p14Medium}>Gửi lời chúc</div>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {hasMore && !loading && (
          <div className={classes.loadMoreBtn} onClick={loadMore}>
            Xem thêm 10 người khác
          </div>
        )}
      </div>
    </div>
  );
};

export default BirthdayPopup;