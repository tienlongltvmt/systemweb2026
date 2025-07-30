import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';
export const checkViewHeightScroll = () => {
    if(window.innerHeight < 600) return 250
    if(window.innerHeight < 720) return 300
    if(window.innerHeight < 850) return 350
    return 400
}
export default makeStyles((theme) => ({
    filterContainer: {
        width: '100%',
        height: 56,
        borderRadius: 30,
        backgroundColor: '#f8f1fa',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0 10%',
    },
    filterItem: {
        height: '80%',
        width: '22%',
        color: '#2a157e99',
        borderRadius: 30,
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
    },
    filterItemMulti: {
        height: '80%',
        width: '35%',
        color: '#2a157e99',
        borderRadius: 30,
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
    },
    selectedItems: {
        flex: 1,
        display: 'flex',
    },
    selectItem: {
        height: '100%',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0px 20px',
        cursor: 'pointer',
    },
    selectedItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: '100%',
        width: '100%',
        
    },
    selectedItemCancel: {
        paddingRight: 5,
        color: 'red'
    },
    inputSearch: {
        '&::placeholder': {
            color: '#36157eaa',
        },
        width: '28%',
        border: 'none',
        backgroundColor: '#eddbf3',
        outline: 'none',
        marginLeft: 5,
        color: '#2a157e99',
    },
    filterItemText: {
        fontSize: 14,
    },
    selectOptions: {
        position: 'absolute',
        width: '100%',
        maxHeight: 320,
        overflowY: 'auto',
        '&::-webkit-scrollbar': {
            width: '0.4em',
        },
        '&::-webkit-scrollbar-track': {
            boxShadow: 'inset 0 0 6px #e5c1ef',
            webkitBoxShadow: 'inset 0 0 #e5c1ef'
        },
        '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#9678ba',
        },
        left: 0,
        top: 'calc(100% + 5px)',
        backgroundColor: '#f8f1fa',
        borderRadius: 6,
        padding: '14px 0px',
        zIndex: 10,
        boxShadow: '0px 2px 6px #00000026',
        fontSize: 15,
    },
    selectOption: {
        height: 31,
        display: 'flex',
        alignItems: 'center',
    },
    selectOptionText: {
        height: 21,
        padding: '0px 20px',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        width: '100%',
    },
    selectOptionTextNoData: {
        cursor: 'default',
    },
    active: {
        backgroundColor: '#eddbf3',
    },
    filterItemButton: {
        border: '2px solid #fff',
        justifyContent: 'center',
        cursor: 'pointer'
    },
    filterItemButtonEnable: {
        backgroundColor: '#9678ba',
        color: '#fff'
    },
    filterItemEnable: {
        backgroundColor: '#eddbf3',
        color: '#36157e'
    },
    paperInfoBox: {
        marginTop: 58,
        padding: '0 50px',
        display: 'flex',
        justifyContent: 'space-between',
        color: '#36157e',
        [theme.breakpoints.down(1536)]: {
            justifyContent: 'space-around',
            flexWrap: 'wrap',
        },
    },
    paperInfoItem: {
        width: 212,
        height: 134,
        borderRadius: 6,
        marginBottom: 60,
        boxShadow: '0px 4px 4px #00000026',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        [theme.breakpoints.down(1536)]: {
            margin: '0px 50px 60px 50px',
        },
        [theme.breakpoints.down(1336)]: {
            margin: '0px 20px 60px 20px',
        },
    },
    paperInfoItemName: {
        marginLeft: '30%',
        width: '70%',
        height: '50%',
        display: 'flex',
        paddingLeft: 15,
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        fontSize: 14,
    },
    paperInfoItemNumber: {
        height: '50%',
        display: 'flex',
        justifyContent: 'center',
        fontSize: 20,
    },
    paperInfoItemIconBox: {
        position: 'absolute',
        height: 64,
        width: 64,
        top: '-32px',
        left: 12,
        backgroundColor: '#f8f1fa',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 6,
    },
    chartBox: {
        width: '100%',
        flexWrap: 'wrap',
        padding: '0 40px',
        display: 'flex',
        justifyContent: 'space-around',

    },
    chartItem: {
        width: 650,
        height: 410,
        padding: '0px 10px 0px 50px',
        color: '#36157e',
        position: 'relative',
        boxShadow: '0px 4px 10px #00000026',
        borderRadius: 6,
        marginBottom: 50,
    },
    chartItemTitle: {
        width: '100%',
        height: 50,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: 18,
    },
    chartItemBox: {
        height: 314,
        width: 560,
    },
    noDataBox: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-evenly',
        alignItems: 'center',
    },
    noData: {
        width: 360,
        height: 200,
    },
    noDataText: {
        color: '#3338',
        fontSize: 18,
    },
    chartItemName: {
        position: 'absolute',
        width: 100,
        textAlign: 'center',
        left: '-15px',
        top: 185,
        transform: 'rotate(-90deg)',
        fontSize: 12,
    },
    chartItemFooter: {
        width: '100%',
        height: 46,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: 12,

    },
    tableTreeBox: {
        width: '100%',
        padding: '0px 50px',
    },
    tableTree: {
        width: '100%',
        overflowX: 'auto',
        paddingBottom: 10,
        position: 'relative',
        '&::-webkit-scrollbar': {
            width: '0.4em',
        },
        '&::-webkit-scrollbar-track': {
            boxShadow: 'inset 0 0 6px #e5c1ef',
            webkitBoxShadow: 'inset 0 0 #e5c1ef'
        },
        '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#9678ba',
        }
    },
    tableTreeHeader: {
        position: 'absolute',
        height: 75,
        width: '100%',
        minWidth: 1820,
        borderRadius: '6px 6px 0px 0px',
        backgroundColor: '#bb83ce',
        display: 'flex',
    },
    tableTreeContent: {
        marginTop: 75,
        width: '100%',
        minWidth: 1820,
        maxHeight: checkViewHeightScroll(),
        overflowY: 'auto',
        backgroundColor: '#f8f1fa',
        borderRadius: '0px 0px 6px 6px',
        color: '#36157e',
        fontSize: 14,
        '&::-webkit-scrollbar': {
            width: '0.4em',
        },
        '&::-webkit-scrollbar-track': {
            boxShadow: 'inset 0 0 6px #e5c1ef',
            webkitBoxShadow: 'inset 0 0 #e5c1ef'
        },
        '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#9678ba',
        }
    },
    tableTreeContentParent: {
        width: '100%',
        display: 'flex',
        flexWrap: 'wrap',
        minHeight: 75,
    },
    tableTreeContentChild: {
        width: '100%',
        display: 'flex',
    },
    tableTreeContentItemParent: {
        height: 75,
          
    },
    tableTreeContentItemChild: {
        height: 50,
    },
    tableTreeItem: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    tableTreeItemHeader: {
        fontSize: 14,
        color: '#fff'
    },
    tableTreeItemHeaderIcon: {
        padding: 1,
        width: 12,
        height: 8,
    },
    tableItemProject: {
        width: '12.2%',
    },
    tableItemStatus: {
        width: '7.6%',
    },
    tableItemDepartment: {
        width: '16.8%',
    },
    tableItemDepartmentContent: {
        display: 'flex',
        justifyContent: 'center',
        padding: 20,
        alignItems:'center'
    },
    tableItemTotalWork: {
        width: '8.4%',
    },
    tableItemWorkCompleted: {
        width: '11.4%',
    },
    tableItemUnfinishedWork: {
        width: '12.8%',
    },
    tableItemOverdueWork: {
        width: '9.8%',
    },
    tableItemCancelWork: {
        width: '10%',
    },
    tableItemRefuseWork: {
        width: '11%',
    },
    tableItemProjectParentIcon: {
        margin: '0px 30px 0px 15px',
        width: 14,
        height: 14,
        cursor: 'pointer',
    }, 
    tableItemProjectParent: {
        flex: 1,
        display: 'flex',
        justifyItems: 'center',
        display: "-webkit-box",
        boxOrient: "vertical",
        lineClamp: 2,
        wordBreak: "break-all",
        overflow: "hidden",
        textOverflow:"ellipsis",
    },
    tableItemProjectChildren: {
        paddingLeft: 80,
        flex: 1,
        display: 'flex',
        justifyItems: 'center',
    },
    textNoti:{
        position: "absolute",
        bottom: "49px",
        width: "100%",
        margin:" 0px 30px 0px 15px"
    },
    tableTreeHeaderBottom:{
        position: 'absolute',
        width: '100%',
        minWidth: 1820,
        backgroundColor: '#bb83ce',
        display: 'flex',
        bottom: 0 ,
        border:'none',
        height:45
    }
    
}));