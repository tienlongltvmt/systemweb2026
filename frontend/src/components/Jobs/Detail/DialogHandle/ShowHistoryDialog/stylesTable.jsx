import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    groupCondition: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
    },
    boxCondition: { width: 200 },
    listItemCondition: {
        display: 'flex',
        gap: 8,
        height: 36,
    },
    boxItem: {
        display: 'flex',
        gap: 8,
    },
    btn:{
        minWidth: 24,
        width: 24,
        height: 24,
        borderRadius: '50%',
        background: '#DCDCDC',
    },
    boxButtonAdd:{
        '& .MuiButton-root':{
            minWidth:'24px !important'
        }
    },
    statusActionValidated: {
        backgroundColor: '#cbf5cd',
        color: '#0eab38',
        height: 36,
        width: 80,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
      },
      statusActionExpire: {
        backgroundColor: '#f5d2d0',
        color: '#e82f25',
        height: 36,
        width: 90,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
      },
    actionUnActive:{
        width: 120,
        height: 36,
        display: 'flex',
        alignItems: 'center',
        borderRadius: 10,
        justifyContent:' center',
        backgroundColor: '#D8D8D8',
        color: '#343434',
        cursor:'pointer',
    },
    actionActive:{
        width: 120,
        height: 36,
        display: 'flex',
        alignItems: 'center',
        borderRadius: 10,
        justifyContent:' center',
        backgroundColor: '#D8D8D8',
        color: '#343434',
        cursor:'pointer',
    },
    divDisable:{
        width:'100%',
        height:'100%',
        display:'flex',
        alignItems:'center',
        justifyContent:'center'
    },
    titleDowndload: {
        fontSize: 14,
        lineHeight: '20px',
        color: '#343434',
        fontWeight: 500,
        borderRadius: 8,
        width: 74,
        height: 36,
        display: 'flex',
        justifyContent: 'center',
        alignItems:'center',
        cursor:'pointer',
    },
    divFile:{
        gap:12,
        marginBottom:8,
        color: colors.brandSecondC1000
    },
    divReason:{
        // fontSize: 14, 
        // fontWeight: 400,
        // color: '#000000',
        // display: "-webkit-box",
        // boxOrient: "vertical",
        // lineClamp: 3,
        // wordBreak: "break-word",
        // overflow: "hidden",
        // textOverflow:'ellipsis',
        maxWidth:400
    },
    groupAction:{
        display:'flex',
        justifyContent: 'flex-end',
        flex: 1,
        gap: 8,
    },
    rowHistory: {
      background: '#F2F6FA',
      padding: 20,
      borderRadius: 16,
      gap: 4,
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: 4
    },
    groupInfo: {
      display: 'flex',
      gap: 16
    },
    groupInfoAvatar: {
      '& img': {
        width: 24,
        height: 24,
        borderRadius: '50%',
        objectFit: 'cover',
      }
    },
    groupInfoContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: 4
    },
    groupInfoContentContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: 4
    },
    groupInfoContentName: {
      fontSize: 14,
      fontWeight: 600,
      lineHeight: '150%',
      color: colors.systemBlack,
    },
    groupInfoContentAttachments: {
      padding: 0,
      margin: 0
    },
    groupInfoContentDate: {
      color: colors.brandMainC600,
      fontSize: 14,
      fontWeight: 400
    }
}));
