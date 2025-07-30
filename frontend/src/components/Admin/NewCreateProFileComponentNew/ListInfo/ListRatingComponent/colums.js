export const nameColumns = {
    ratingDate: 'rating_date',
    ratingUser: 'rating_user',
    progress: 'progress',
    attitude:'attitude',
    quality:'quality',
    attitudeAssessment:'attitude_assessment',  
    qualityEvalution:'quality_evalution',
  };
  export const colums = [
      {
        id: nameColumns.ratingDate,
        numeric: false,
        disablePadding: true,
        label: 'Ngày đánh giá',
        minWidth: 100,
      },
      {
        id: nameColumns.ratingUser,
        numeric: false,
        disablePadding: false,
        minWidth: 220,
        align: 'center',
        label: 'Người đánh giá',
      },
      {
        id:nameColumns.progress,
        numeric: false,
        disablePadding: false,
        minWidth: 50,
        label: 'Tiến độ',
      },
      {
        id:nameColumns.attitude,
        numeric: false,
        disablePadding: false,
        minWidth: 50,
        label: 'Thái độ',
      },
      {
        id:nameColumns.quality,
        numeric: false,
        disablePadding: false,
        minWidth: 70,
        label: 'Chất lượng'
      },
      {
        id:nameColumns.attitudeAssessment,
        numeric: false,
        disablePadding: false,
        minWidth: 150,
        label: 'Đánh giá thái độ'
      },
      {
        id:nameColumns.qualityEvalution,
        numeric: false,
        disablePadding: false,
        minWidth: 150,
        label: 'Đánh giá chất lượng',
      },
  ];