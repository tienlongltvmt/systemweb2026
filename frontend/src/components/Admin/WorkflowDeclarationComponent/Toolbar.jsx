import React, { memo } from 'react';
import PropTypes from 'prop-types';
import { useHistory, useLocation } from 'react-router';
import GroupButton from '@helpers/GroupButton';
import ButtonOutLine from '@helpers/GroupButton/ButtonOutLine';
import icons from '@assets/icon';
import { PATH_ROUTE } from '@constants/pathRoute';

const rootStyle = {
  display: 'flex',
  justifyContent: 'flex-start',
  alignsItem: 'center',
  width: '100%',
  gap: '16px',
  paddingBottom: '16px',
};
const ToolbarComponent = (props) => {
  const {
    numSelected,
    setNumberSelected,
    handlePopupOpenActive,
    handlePopupOpenUnActive,
    handleCallPopupDelete,
    filterListWorkFlow
  } = props;

  const { DeleteButton, ButtonOutLine, CreateButton } = GroupButton;
  const history = useHistory();
  const location = useLocation();

  const goToCreateWorkFlow = () => {
    history.push({
      pathname: PATH_ROUTE.createWorkFlow,
      state: { filterListWorkFlow, urlPrev: location.pathname  },
    });
  };

  const styleAccpet = {
    button: {
      border: '1px solid #007FFF',
      outline: 'unset',
      height: 32,
      width: 83,
    },
    title: {
      color: '#007FFF',
      paddingRight: 8,
    },
  };
  const styleActive = {
    button: {
      backgroundColor: '#27AE60',
      height: 32,
      width: 150,
      outline: 'none',
      border: 'none',
    },
    title: {
      color: '#FFFFFF',
    },
  };
  const styleUnActive = {
    button: {
      backgroundColor: '#CC3D3D',
      height: 32,
      width: 150,
      outline: 'none',
      border: 'none',
    },
    title: {
      color: '#FFFFFF',
    },
  };
  return (
    <div style={rootStyle}>
      
      <CreateButton onClick={goToCreateWorkFlow} />
      <ButtonOutLine
        title="Mở hiệu lực"
        styleCustom={styleActive}
        onClick={handlePopupOpenActive}
        icon={icons.iconCalendarTick}
      />
      <ButtonOutLine
        title="Hết hiệu lực"
        styleCustom={styleUnActive}
        onClick={handlePopupOpenUnActive}
        icon={icons.iconCalendarTick}
      />
      {/* {numSelected.length > 0 ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            flex: 1,
            alignsItem: 'center',
            gap: 16,
          }}
        >
          <DeleteButton onClick={handleCallPopupDelete} />
          <ButtonOutLine
            styleCustom={styleAccpet}
            title="Bỏ Chọn"
            onClick={() => setNumberSelected([])}
          />
        </div>
      ) : null} */}
    </div>
  );
};
ToolbarComponent.propTypes = {
  numSelected: PropTypes.number.isRequired,
};
export default memo(ToolbarComponent);
