import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    root:{
   
    },
    subTitle:{
        border: '1px solid #CCCCCC',
        height: 122,
        width:600
    },
    divider:{
        height: '121px',
        marginTop:'1px'
    },
    titleBox:{
        display:'flex',
        justifyContent:'center',
        fontSize:'14px',
        color: '#333333',
    },
    titleBoxRate:{
        display:'flex',
        justifyContent:'center',
        marginTop:'14px',
    },
    titleBoxIconRate:{
        display:'flex',
        justifyContent:'center',
     
    },
    number: {
        color: colors.titleBlack,
        fontSize: 40,
        fontWeight: 500
    },
    rate: {
        color: '#2ED361',
        fontSize: 14,
        fontWeight: 400,
    },
    numberRate: {
        display: 'flex',
        flexDirection: 'rows',
    },
    GrowthRate: {
        color: '#2ED361',
        fontSize: 18,
        fontWeight: 400,
        marginTop: 22,
        marginLeft: 4,
    },
    containerBox:{
        borderRight: '1px solid #CCCCCC',
        height: 121,
        cursor: 'pointer'
    },
    activeBox: {
        borderBottom: '1px solid #CCCCCC',
        height: 121,
        cursor: 'pointer',
        backgroundColor: '#F5F5F5'
    },
    listNumberRate:{
        display:'flex',
        marginTop: 13,
        height: 28,
    },
    allRate :{
        // height: 28,
        border: '1px solid #CCCCCC',
        backgroundColor: '#FFFFFF',
        borderRadius:14,
        display:'flex',
        cursor: 'pointer',
        color: '#000000'
    },
    nameRate:{
        padding: '7px 14px 7px 15px',
        fontSize: 14,
        display: 'flex'
    },
    itemRate:{
        width: 45,
        border: '1px solid #CCCCCC',
        backgroundColor: '#FFFFFF',
        borderRadius:14,
        display:'flex',
        marginLeft : 12,
    },
    itemRateColor:{
        minWidth: 65,
        backgroundColor: 'rgb(255, 194, 14, 0.2)',
        borderRadius:14,
        display:'flex',
        alignItems: 'center',
        fontWeight: 700,
        color: '#000000',
        border: '1px solid #007FFF'
    },
    nameItemRate:{
        padding: '4px 2px 7px 10px',
        fontSize: 14,
        display:'flex'
    },
    iconRateMini:{
        width: 8,
        height: 8,
        marginLeft: 5,
    },
    listReview:{
        marginTop: 20
    },
    infoUser:{
        display:'flex'
    },
    viewerName:{
        fontSize: 14,
        fontWeight: 400,
        marginLeft:8,
        color: '#000000',
    },
    iconAccount:{
        borderRadius: '50%',
        // backgroundColor: '#C4C4C4',
        width: 22,
        height: 22
    },
    titleReview:{
        display:'flex',
        marginTop: 10

    },
    subTitleReview:{
        fontSize: 12,
        fontWeight: 400,
        color: '#000000',
    },
    dot:{
        borderRadius: '50%',
        backgroundColor: '#C4C4C4',
        width: 4,
        height: 4,
        marginLeft: 8,
        marginTop: 4
    },
    timeReview:{
        marginLeft: 6,
        fontSize: 10,
        color: '#000000',
        opacity: 0.5,
        
    },
    criteria:{
        display:'flex',
        marginTop: 3
    },
    itemCriteria:{
        background: '#F5F5F5',
        borderRadius: 5,
        width: 200,
        marginRight: 6,
        display:'flex'
    },
    itemNameCriteria:{
        padding :'4px 0px 4px 11px',
        fontSize: 11,
        fontWeight: 400,
        color: '#000000',
    },
    itemRateCriteria:{
        paddingTop : 1,
        paddingLeft : 14,
        paddingRight: 7
    },
    description:{
        fontSize: 12,
        fontWeight: 400,
        color: '#999999',
        marginTop: 5
    },
    dividerReview: {
        marginTop: 12,
        marginBottom:20,
        backgroundColor: '#CCCCCC'
    },
    filter:{
        marginBottom: 20
    }
}));