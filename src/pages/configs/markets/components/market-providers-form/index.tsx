// import type { DetailsConfigFormValues } from '../schema';
// import type { CurrencyType } from 'src/api/generated/api';

// import { type FC } from 'react';
// import { SquarePen } from 'lucide-react';
// import { useWatch, useFormContext } from 'react-hook-form';

// import { Box, Paper, Stack, Button, IconButton, Typography } from '@mui/material';

// import { useTranslate } from 'src/locales';

// import { Iconify } from 'src/components/iconify';
// import { Field } from 'src/components/hook-form';

// export interface MarketProvidersFormProps {
//   mode?: 'CREATE' | 'EDIT' | null;
//   baseCurrency?: CurrencyType;
//   quoteCurrency?: CurrencyType;
//   onCancel?: () => void;
//   onSubmit?: () => void;
//   onEdit?: () => void;
// }

// export const MarketProvidersForm: FC<MarketProvidersFormProps> = ({
//   mode,
//   baseCurrency,
//   quoteCurrency,
//   onCancel,
//   onSubmit,
//   onEdit,
// }) => {
//   const { t } = useTranslate();

//   const { control } = useFormContext<DetailsConfigFormValues>();

//   const isConfigActive = useWatch({ control, name: 'isActive' });

//   const imageRender = (imageSrc?: string) =>
//     imageSrc ? (
//       <Box sx={{ width: 24, height: 24, borderRadius: '50%', overflow: 'hidden' }}>
//         <img
//           src={imageSrc}
//           alt=""
//           style={{
//             width: 24,
//             height: 24,
//             borderRadius: '50%',
//           }}
//         />
//       </Box>
//     ) : (
//       <Iconify icon="custom:code-sandbox" stroke="white" />
//     );

//   const actionsRender = () => {
//     switch (mode) {
//       case 'CREATE':
//         return (
//           <>
//             <Button variant="contained" onClick={onCancel}>
//               {t('cancel')}
//             </Button>
//             <Button variant="outlined" onClick={onSubmit}>
//               {t('create-market')}
//             </Button>
//           </>
//         );
//       case 'EDIT':
//         return (
//           <>
//             <Button variant="contained" onClick={onCancel}>
//               {t('cancel')}
//             </Button>
//             <Button variant="outlined" onClick={onSubmit}>
//               {t('save-changes')}
//             </Button>
//           </>
//         );
//       default:
//         return (
//           <IconButton onClick={onEdit}>
//             <SquarePen strokeWidth={1} />
//           </IconButton>
//         );
//     }
//   };

//   return (
//     <Paper sx={{ p: 3 }}>
//       <Stack direction="row" alignItems="center" justifyContent="space-between">
//         <Stack direction="row" gap={1} alignItems="center" justifyContent="center">
//           {imageRender()}
//           <Typography variant="body1" fontWeight="Bold">
//             {`${baseCurrency}/${quoteCurrency}`}
//           </Typography>
//           {mode && (
//             <Stack
//               alignItems="center"
//               justifyContent="center"
//               pr={1}
//               bgcolor={isConfigActive ? 'success.lighter' : 'action.hover'}
//               borderRadius={1}
//             >
//               <Field.Switch
//                 name="isActive"
//                 label={t(isConfigActive ? 'active' : 'not-active')}
//                 slotProps={{
//                   controlLabel: {
//                     typography: {
//                       sx: {
//                         color: isConfigActive ? 'success.main' : 'action.disable',
//                       },
//                     },
//                   },
//                   switch: {
//                     name: t(isConfigActive ? 'active' : 'not-active'),
//                     size: 'small',
//                     color: isConfigActive ? 'success' : 'default',
//                     // disabled: isProcessing,
//                   },
//                 }}
//               />
//             </Stack>
//           )}
//         </Stack>
//         <Stack direction="row" gap={1} alignItems="center" justifyContent="center">
//           {actionsRender()}
//         </Stack>
//       </Stack>
//     </Paper>
//   );
// };

// import type { IKanbanTask, IKanbanColumn } from 'src/types/kanban';

// import { toast } from 'sonner';
// import { memo, useCallback } from 'react';
// import { AnimatePresence } from 'framer-motion';
// import { useBoolean } from 'minimal-shared/hooks';

// import { clearColumn, updateColumn, deleteColumn } from 'src/actions/kanban';

// import { useColumnDnd } from '../hooks/use-column-dnd';
// import { KanbanTaskItem } from '../item/kanban-task-item';
// import { KanbanColumnToolBar } from './kanban-column-toolbar';
// import { getAttr, columnMotionOptions } from '../utils/helpers';
// import { ColumnRoot, ColumnList, ColumnWrapper } from './styles';

// // ----------------------------------------------------------------------

// type ColumnProps = React.ComponentProps<typeof ColumnRoot> & {
//   column: IKanbanColumn;
//   tasks: IKanbanTask[];
// };

// const TaskList = memo(({ column, tasks }: ColumnProps) =>
//   tasks.map((task) => <KanbanTaskItem key={task.id} task={task} columnId={column.id} />)
// );

// // ----------------------------------------------------------------------

// export function KanbanColumn({ column, tasks, sx, ...other }: ColumnProps) {
//   const { taskListRef, dragHandleRef, columnRef, columnWrapperRef, state } = useColumnDnd(column);

//   const openAddTask = useBoolean();

//   const handleUpdateColumn = useCallback(
//     async (columnName: string) => {
//       try {
//         if (column.name !== columnName) {
//           updateColumn(column.id, columnName);

//           toast.success('Update success!', { position: 'top-center' });
//         }
//       } catch (error) {
//         console.error(error);
//       }
//     },
//     [column.id, column.name]
//   );

//   const handleClearColumn = useCallback(async () => {
//     try {
//       clearColumn(column.id);
//     } catch (error) {
//       console.error(error);
//     }
//   }, [column.id]);

//   const handleDeleteColumn = useCallback(async () => {
//     try {
//       deleteColumn(column.id);

//       toast.success('Delete success!', { position: 'top-center' });
//     } catch (error) {
//       console.error(error);
//     }
//   }, [column.id]);

//   const renderHeader = () => (
//     <KanbanColumnToolBar
//       dragHandleRef={dragHandleRef}
//       totalTasks={tasks.length}
//       columnName={column.name}
//       onUpdateColumn={handleUpdateColumn}
//       onClearColumn={handleClearColumn}
//       onDeleteColumn={handleDeleteColumn}
//       onToggleAddTask={openAddTask.onToggle}
//     />
//   );

//   const renderTaskList = () => (
//     <ColumnList ref={taskListRef}>
//       <AnimatePresence>
//         <TaskList column={column} tasks={tasks} />
//       </AnimatePresence>
//       {/* {renderDropIndicator()} */}
//     </ColumnList>
//   );

//   return (
//     <ColumnWrapper
//       {...columnMotionOptions(column.id)}
//       {...{
//         [getAttr('dataColumnId')]: column.id,
//       }}
//       ref={columnWrapperRef}
//     >
//       <ColumnRoot
//         {...{
//           [getAttr('blockBoardPanning')]: true,
//         }}
//         ref={columnRef}
//         sx={sx}
//         {...other}
//       >
//         {renderHeader()}
//         {renderTaskList()}
//       </ColumnRoot>
//     </ColumnWrapper>
//   );
// }
