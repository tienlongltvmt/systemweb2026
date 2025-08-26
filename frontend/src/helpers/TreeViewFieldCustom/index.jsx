import React, { useState, useEffect  } from 'react';
import {
    TextField,
    CircularProgress,
    ClickAwayListener,
    Paper,
    IconButton,
    InputAdornment,
    Typography,
} from '@material-ui/core';
import { TreeItem, TreeView } from '@material-ui/lab';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import ArrowDropDownIcon from '@material-ui/icons/ArrowDropDown';
import useStyles from '@helpers/TreeViewFieldCustom/styles';
import { useController } from 'react-hook-form';
import icons from '@assets/icon';
import clsx from 'clsx';
import search from '@assets/icon/search.svg';

const ALL_NODE = { id: null, name: 'Tất cả' };

export default function TreeViewFieldCustom({ name, label, data = [], onSelect, isLoading,
                                                control,
                                                defaultValue = '',
                                                require,
                                                requireSignal, }) {
    const {
        field: { value, onChange, ref },
    } = useController({
        name,
        control,
        rules: { required: require || requireSignal },
        defaultValue: defaultValue,
    });

    const [expanded, setExpanded] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [open, setOpen] = useState(false);
    const [selectedLabel, setSelectedLabel] = useState('Tất cả');
    const classes = useStyles();

    // Cập nhật label khi value thay đổi (vd: reset)
    useEffect(() => {
        if (!value) {
            setSelectedLabel('Tất cả');
            return;
        }
        const findNode = (nodes, id) => {
            for (let node of nodes) {
                if (node.id === id) return node;
                if (node.children) {
                    const found = findNode(node.children, id);
                    if (found) return found;
                }
            }
            return null;
        };
        const node = findNode(data, value);
        setSelectedLabel(node ? node.name : 'Tất cả');
    }, [value, data]);

    // Toggle expand
    const handleToggle = (event, nodeIds) => {
        setExpanded(nodeIds);
    };

    // Chọn node
    const handleSelectNode = (node) => {
        setSelectedLabel(node?.name || ALL_NODE.name);
        onChange(node?.id ? node : null);
        setOpen(false);
        onSelect?.(node?.id ? node : null);
    };

    const handleSelectAll = () => handleSelectNode(null);

    // Tìm kiếm
    const filterTree = (nodes, query) => {
        if (!query) return nodes;
        return nodes
            .map((node) => {
                const hit = node.name.toLowerCase().includes(query.toLowerCase());
                const children = node.children?.length ? filterTree(node.children, query) : [];
                if (hit || children.length) return { ...node, children };
                return null;
            })
            .filter(Boolean);
    };

    const filteredData = filterTree(data, searchText);

    // Render cây
    const renderTree = (nodes) =>
        nodes.map((node) => (
            <TreeItem
                key={node.id}
                nodeId={String(node.id)}
                label={node.name}
                onLabelClick={(e) => {
                    e.preventDefault();
                    handleSelectNode(node);
                }}
            >
                {node.children?.length ? renderTree(node.children) : null}
            </TreeItem>
        ));

    const CustomArrowIcon = () => {
        return (
            <img
                src={icons.arrowDown}
                alt="arrowDown"
                className={classes.arrowDown}
            />
        );
    };

    const CustomSearchIcon = () => {
        return (
            <img
                src={icons.search}
                alt="search"
                className={classes.searchIcon}
            />
        );
    };

    return (
        <>
            <Typography className={classes.title}>{label}</Typography>

            <ClickAwayListener onClickAway={() => setOpen(false)}>
                <div style={{position: 'relative'}}>
                    {/* Ô input hiển thị label */}
                    <TextField
                        value={selectedLabel}
                        onClick={() => setOpen((prev) => !prev)}
                        fullWidth
                        variant="outlined"
                        size="small"
                        placeholder="Chọn bộ phận"
                        inputRef={ref}
                        className={classes.selectedDepartment}
                        InputProps={{
                            readOnly: true,
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton size="small">
                                        <CustomArrowIcon />
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />

                    {/* Dropdown Tree + Search */}
                    {open && (
                        <Paper
                            style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                right: 0,
                                marginTop: 4,
                                zIndex: 10,
                                maxHeight: 400,
                                overflow: 'auto',
                                paddingRight: 10,
                            }}
                        >
                            {isLoading ? (
                                <div style={{ padding: 8, textAlign: 'center' }}>
                                    <CircularProgress size={24} />
                                </div>
                            ) : (
                                <>
                                    {/* Option TẤT CẢ */}
                                    <div
                                        onClick={handleSelectAll}
                                        style={{
                                            padding: '8px 12px',
                                            cursor: 'pointer',
                                            borderBottom: '1px solid rgba(0,0,0,0.06)',
                                            fontWeight: 500,
                                        }}
                                    >
                                        {ALL_NODE.name}
                                    </div>

                                    {/* Search */}
                                    <TextField
                                        placeholder=" Nhập tên bộ phận"
                                        variant="outlined"
                                        size="small"
                                        fullWidth
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                        style={{ margin: 8 }}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <IconButton size="small">
                                                        <CustomSearchIcon />
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                    <TreeView
                                        defaultCollapseIcon={<ExpandMoreIcon />}
                                        defaultExpandIcon={<ChevronRightIcon />}
                                        expanded={expanded}
                                        onNodeToggle={handleToggle}
                                        className={classes.treeNode}
                                    >
                                        {renderTree(filteredData)}
                                    </TreeView>
                                </>
                            )}
                        </Paper>
                    )}
                </div>
            </ClickAwayListener>
        </>
    );
}
