import { HOSPITALITY_NOT_NEEDED } from '@constants/duties';
import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { pdf } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';
import { AssignmentCode } from '@definition/assignment';
import { DutiesTemplateType, SchedWeekType } from '@definition/schedules';
import { Week } from '@definition/week_type';
import { WEEK_TYPE_NO_MEETING } from '@constants/index';
import { displaySnackNotification } from '@services/states/app';
import { getMessageByCode } from '@services/i18n/translation';
import {
  DutyFieldDefinitionType,
  MeetingDutiesConfigType,
  schedulesDutiesConfig,
  schedulesDutiesExportSettingsSave,
  schedulesDutiesFieldList,
  schedulesDutiesGetFieldValue,
  schedulesDutiesMeetingStatus,
  schedulesDutiesSections,
  schedulesDutiesSectionTitle,
  schedulesGetMeetingDate,
} from '@services/app/schedules';
import { dutiesSourceId } from '@services/app/duties';
import { schedulesState } from '@states/schedules';
import { sourcesState } from '@states/sources';
import { personsState } from '@states/persons';
import { weekTypeLocaleState } from '@states/weekType';
import { headerForScheduleState } from '@states/field_service_groups';
import {
  displayNameMeetingsEnableState,
  fullnameOptionState,
  JWLangLocaleState,
  meetingDutiesExportSettingsState,
  userDataViewState,
} from '@states/settings';
import { personGetDisplayName } from '@utils/common';
import { useAppTranslation } from '@hooks/index';
import {
  DutiesCardIconType,
  DutiesScheduleCardType,
  DutiesScheduleRowType,
} from '@views/meetings/duties/index.types';
import {
  DutiesTableCellType,
  DutiesTableColumnType,
  DutiesTableRowType,
} from '@views/meetings/duties/table/index.types';
import { TemplateMeetingDuties, TemplateMeetingDutiesTable } from '@views/index';
import { MICROPHONE_GROUP_GAP } from '@views/meetings/duties/packDuties';
import { DutiesExportSettings, DutiesExportType } from './index.types';

type DutyMeeting = 'midweek' | 'weekend';

type DutyMatcher = (field: DutyFieldDefinitionType) => boolean;

type DutyGroup = (field: DutyFieldDefinitionType) => string | undefined;

type MeetingSlotType = {
  id: string;
  schedule: SchedWeekType;
  meeting: DutyMeeting;
  status: ReturnType<typeof schedulesDutiesMeetingStatus>;
  date: string;
  sortDate: string;
  event?: string;
};

const MEETINGS: DutyMeeting[] = ['midweek', 'weekend'];

// combined and split audio/video coexist here: only the duty the congregation
// configured produces fields, so the unused ones drop out on their own
const STATIC_DUTIES: {
  code: AssignmentCode;
  icon: DutiesCardIconType;
  label: string;
  tableLabel?: string;
}[] = [
  {
    code: AssignmentCode.DUTIES_AudioVideo,
    icon: 'audioVideo',
    label: 'tr_audioVideo',
  },
  { code: AssignmentCode.DUTIES_Audio, icon: 'audio', label: 'tr_dutiesAudio' },
  { code: AssignmentCode.DUTIES_Video, icon: 'video', label: 'tr_dutiesVideo' },
  {
    code: AssignmentCode.DUTIES_Microphone,
    icon: 'microphone',
    label: 'tr_dutiesMicrophones',
    tableLabel: 'tr_dutiesMicrophone',
  },
  { code: AssignmentCode.DUTIES_Stage, icon: 'stage', label: 'tr_dutiesStage' },
  {
    code: AssignmentCode.DUTIES_EntranceAttendant,
    icon: 'entranceAttendant',
    label: 'tr_dutiesEntranceAttendant',
  },
  {
    code: AssignmentCode.DUTIES_AuditoriumAttendant,
    icon: 'auditoriumAttendant',
    label: 'tr_dutiesAuditoriumAttendant',
  },
  {
    code: AssignmentCode.DUTIES_Hospitality,
    icon: 'hospitality',
    label: 'tr_hospitality',
  },
  {
    code: AssignmentCode.DUTIES_VideoconferenceHost,
    icon: 'videoconferenceHost',
    label: 'tr_dutiesVideoconferenceHost',
  },
];

const useDutiesExport = (onClose: DutiesExportType['onClose']) => {
  const { t } = useAppTranslation();

  const schedules = useAtomValue(schedulesState);
  const sources = useAtomValue(sourcesState);
  const persons = useAtomValue(personsState);
  const weekTypes = useAtomValue(weekTypeLocaleState);
  const dataView = useAtomValue(userDataViewState);
  const congregation = useAtomValue(headerForScheduleState);
  const sourceLang = useAtomValue(JWLangLocaleState);
  const displayNameEnabled = useAtomValue(displayNameMeetingsEnableState);
  const fullnameOption = useAtomValue(fullnameOptionState);
  const savedExportSettings = useAtomValue(meetingDutiesExportSettingsState);

  const [startWeek, setStartWeek] = useState('');
  const [endWeek, setEndWeek] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orientation, setOrientation] = useState(
    savedExportSettings.orientation
  );
  const [fontSize, setFontSize] = useState(savedExportSettings.fontSize);
  const [template, setTemplate] = useState<DutiesTemplateType>(
    savedExportSettings.template
  );

  const handleSetStartWeek = (value: string) => {
    setStartWeek(value);
    setEndWeek((end) => (end < value ? '' : end));
  };
  const canExport =
    startWeek.length > 0 && endWeek.length > 0 && endWeek >= startWeek;

  const handleSetEndWeek = (value: string) => setEndWeek(value);

  const handleSetOrientation = async (value: 'portrait' | 'landscape') => {
    setOrientation(value);

    await schedulesDutiesExportSettingsSave({
      orientation: value,
      fontSize,
      template,
    });
  };

  const handleSetFontSize = async (value: number) => {
    setFontSize(value);

    await schedulesDutiesExportSettingsSave({
      orientation,
      fontSize: value,
      template,
    });
  };

  const handleSetTemplate = async (value: DutiesTemplateType) => {
    setTemplate(value);

    await schedulesDutiesExportSettingsSave({
      orientation,
      fontSize,
      template: value,
    });
  };

  const personName = (uid: string) => {
    if (uid === HOSPITALITY_NOT_NEEDED) return t('tr_hospitalityNotNeeded');
    if (uid.length === 0) return '';

    const person = persons.find((record) => record.person_uid === uid);

    // a deleted person leaves no name to print
    if (!person) return '';

    return personGetDisplayName(person, displayNameEnabled, fullnameOption);
  };

  const meetingEvent = (schedule: SchedWeekType, meeting: DutyMeeting) => {
    const weekType =
      schedule[`${meeting}_meeting`]?.week_type.find(
        (record) => record.type === dataView
      )?.value ?? Week.NORMAL;

    if (!WEEK_TYPE_NO_MEETING.includes(weekType)) return undefined;

    const source = sources.find((record) => record.weekOf === schedule.weekOf);

    const eventName =
      source?.[`${meeting}_meeting`].event_name.find(
        (record) => record.type === dataView
      )?.value ?? '';

    if (eventName.length > 0) return eventName;

    return weekTypes.find((record) => record.id === weekType)?.week_type_name;
  };

  // same rule as the editor: no row for a meeting that is not held
  const meetingSlots = (weeks: SchedWeekType[]): MeetingSlotType[] => {
    return weeks
      .flatMap((schedule) =>
        MEETINGS.map((meeting): MeetingSlotType => {
          const meetingDate = schedulesGetMeetingDate({
            week: schedule.weekOf,
            meeting,
            short: true,
          });

          return {
            id: `${schedule.weekOf}_${meeting}`,
            schedule,
            meeting,
            status: schedulesDutiesMeetingStatus(schedule, meeting),
            date: meetingDate.locale,
            sortDate: meetingDate.date,
            event: meetingEvent(schedule, meeting),
          };
        })
      )
      .filter(
        (slot) =>
          slot.date.length > 0 &&
          (slot.status === 'held' ||
            (slot.status === 'no-meeting' && Boolean(slot.event)))
      )
      .sort((first, second) => first.sortDate.localeCompare(second.sortDate));
  };

  const sectionNote = (
    slot: MeetingSlotType,
    field: DutyFieldDefinitionType
  ) => {
    if (!field.schedule_id) return undefined;

    const sourceId = dutiesSourceId(field.schedule_id);

    const section = schedulesDutiesSections(
      slot.schedule.weekOf,
      slot.meeting
    ).find((record) => record.id === sourceId);

    if (!section) return undefined;

    return schedulesDutiesSectionTitle(
      section,
      slot.schedule.weekOf,
      slot.meeting
    );
  };

  const dutyRows = (
    id: string,
    slots: MeetingSlotType[],
    fieldsOf: (slot: MeetingSlotType) => DutyFieldDefinitionType[],
    matcher: DutyMatcher,
    groupForField?: DutyGroup
  ): DutiesScheduleRowType[] => {
    return slots.map((slot) => {
      const assigned = slot.event
        ? []
        : fieldsOf(slot)
            .filter(matcher)
            .map((field) => ({
              id:
                schedulesDutiesGetFieldValue(slot.schedule, field, dataView) ===
                HOSPITALITY_NOT_NEEDED
                  ? `${slot.id}_hospitality-not-needed`
                  : `${slot.id}_${field.assignment}_${field.schedule_id ?? ''}`,
              name: personName(
                schedulesDutiesGetFieldValue(slot.schedule, field, dataView)
              ),
              groupId: groupForField?.(field),
              // the brother reads from the sheet which parts he covers
              note: sectionNote(slot, field),
            }))
            .filter(
              (person, index, all) =>
                person.name.length > 0 &&
                all.findIndex((item) => item.id === person.id) === index
            );

      return {
        id: `${id}_${slot.id}`,
        date: slot.date,
        event: slot.event,
        persons: assigned,
      };
    });
  };

  const dutyCards = (
    weeks: SchedWeekType[],
    config: MeetingDutiesConfigType
  ) => {
    const slots = meetingSlots(weeks);

    const fieldsOf = (slot: MeetingSlotType) =>
      schedulesDutiesFieldList(
        slot.meeting,
        config,
        schedulesDutiesSections(slot.schedule.weekOf, slot.meeting)
      );

    const allFields = slots.flatMap(fieldsOf);

    const cards: DutiesScheduleCardType[] = [];

    const addCard = (
      id: string,
      name: string,
      icon: DutiesCardIconType,
      matcher: DutyMatcher,
      meetings: DutyMeeting[] = MEETINGS,
      groupGap = 0,
      groupForField?: DutyGroup
    ) => {
      if (!allFields.some(matcher)) return;

      cards.push({
        id,
        name,
        icon,
        customIcon:
          icon === 'custom'
            ? config.custom.find((duty) => duty.id === id)?.icon
            : undefined,
        rows: dutyRows(
          id,
          slots.filter((slot) => meetings.includes(slot.meeting)),
          fieldsOf,
          matcher,
          groupForField
        ),
        groupGap,
      });
    };

    for (const duty of STATIC_DUTIES) {
      addCard(
        String(duty.code),
        t(duty.label),
        duty.icon,
        (field) => field.type === duty.code && !field.schedule_id,
        duty.code === AssignmentCode.DUTIES_Hospitality &&
          !config.schedule_weekly?.value
          ? ['weekend']
          : MEETINGS
      );
    }

    // every week brings its own sections, so the card collects them all
    const microphoneSections = slots.flatMap((slot) =>
      schedulesDutiesSections(slot.schedule.weekOf, slot.meeting)
    );

    const microphoneGroup = (field: DutyFieldDefinitionType) =>
      microphoneSections.find((section) =>
        field.schedule_id?.startsWith(`${section.id}_`)
      )?.id;

    if (microphoneSections.length > 0) {
      addCard(
        'microphone-sections',
        t('tr_dutiesMicrophones'),
        'microphone',
        (field) =>
          field.type === AssignmentCode.DUTIES_Microphone &&
          Boolean(microphoneGroup(field)),
        MEETINGS,
        MICROPHONE_GROUP_GAP,
        microphoneGroup
      );
    }

    // custom duties keep their own card and name
    for (const item of (config.custom ?? []).filter(
      (record) => !record._deleted
    )) {
      addCard(item.id, item.name, 'custom', (field) =>
        Boolean(field.schedule_id?.startsWith(`${item.id}_`))
      );
    }

    return cards;
  };

  const dutyTable = (
    weeks: SchedWeekType[],
    config: MeetingDutiesConfigType
  ): { columns: DutiesTableColumnType[]; rows: DutiesTableRowType[] } => {
    const slots = meetingSlots(weeks);

    const sectionsBySlot = new Map(
      slots.map((slot) => [
        slot.id,
        schedulesDutiesSections(slot.schedule.weekOf, slot.meeting),
      ])
    );

    const fieldsBySlot = new Map(
      slots.map((slot) => [
        slot.id,
        schedulesDutiesFieldList(
          slot.meeting,
          config,
          sectionsBySlot.get(slot.id) ?? []
        ),
      ])
    );

    const allFields = Array.from(fieldsBySlot.values()).flat();

    type TableColumnSpec = {
      id: string;
      label: string;
      resolve: (slot: MeetingSlotType) => DutiesTableCellType | undefined;
    };

    const columnSpecs: TableColumnSpec[] = [];

    const parseTrailingPosition = (value: string) => {
      const match = /_(\d+)$/.exec(value);
      return match ? Number(match[1]) : 1;
    };

    // Static duties: one column per configured position
    for (const duty of STATIC_DUTIES) {
      const matchingFields = allFields.filter(
        (field) => field.type === duty.code && !field.schedule_id
      );

      if (matchingFields.length === 0) continue;

      const positions = [
        ...new Set(
          matchingFields.map((field) => parseTrailingPosition(field.assignment))
        ),
      ].sort((a, b) => a - b);

      const baseLabel = t(duty.tableLabel ?? duty.label);

      for (const pos of positions) {
        const label =
          positions.length > 1 ? `${baseLabel} ${pos}` : baseLabel;

        columnSpecs.push({
          id: `${duty.code}_${pos}`,
          label,
          resolve: (slot) => {
            const field = (fieldsBySlot.get(slot.id) ?? []).find(
              (item) =>
                item.type === duty.code &&
                !item.schedule_id &&
                parseTrailingPosition(item.assignment) === pos
            );

            if (!field) return undefined;

            const raw = schedulesDutiesGetFieldValue(
              slot.schedule,
              field,
              dataView
            );

            if (raw === HOSPITALITY_NOT_NEEDED && pos > 1) return undefined;

            const name = personName(raw);
            return name.length > 0 ? { name } : undefined;
          },
        });
      }
    }

    // Microphone sections: group by section name across slots, one column per position
    if (config.mic_sections.value && !config.schedule_weekly?.value) {
      const sectionOrder: string[] = [];
      const sectionMaxAmount = new Map<string, number>();

      for (const slot of slots) {
        for (const section of sectionsBySlot.get(slot.id) ?? []) {
          const amount = Math.min(section.amount, 4);
          if (amount <= 0) continue;

          if (!sectionMaxAmount.has(section.name)) {
            sectionOrder.push(section.name);
            sectionMaxAmount.set(section.name, amount);
          } else {
            sectionMaxAmount.set(
              section.name,
              Math.max(sectionMaxAmount.get(section.name) ?? 0, amount)
            );
          }
        }
      }

      const micPrefix = t('tr_dutiesMicrophone');

      sectionOrder.forEach((sectionName, sectionIndex) => {
        const maxAmount = sectionMaxAmount.get(sectionName) ?? 1;
        const baseLabel = `${micPrefix} – ${sectionName}`;

        for (let pos = 1; pos <= maxAmount; pos++) {
          const label = maxAmount > 1 ? `${baseLabel} ${pos}` : baseLabel;

          columnSpecs.push({
            id: `mic-section_${sectionIndex}_${pos}`,
            label,
            resolve: (slot) => {
              const section = (sectionsBySlot.get(slot.id) ?? []).find(
                (item) => item.name === sectionName
              );

              if (!section) return undefined;

              const field = (fieldsBySlot.get(slot.id) ?? []).find(
                (item) =>
                  item.type === AssignmentCode.DUTIES_Microphone &&
                  item.schedule_id === `${section.id}_${pos}`
              );

              if (!field) return undefined;

              const name = personName(
                schedulesDutiesGetFieldValue(slot.schedule, field, dataView)
              );

              if (name.length === 0) return undefined;

              const note = schedulesDutiesSectionTitle(
                section,
                slot.schedule.weekOf,
                slot.meeting
              );

              return {
                name,
                note: note !== section.name ? note : undefined,
              };
            },
          });
        }
      });
    }

    // Custom duties: one column per configured position
    for (const item of (config.custom ?? []).filter(
      (record) => !record._deleted
    )) {
      const matchingFields = allFields.filter((field) =>
        Boolean(field.schedule_id?.startsWith(`${item.id}_`))
      );

      if (matchingFields.length === 0) continue;

      const positions = [
        ...new Set(
          matchingFields.map((field) =>
            parseTrailingPosition(field.schedule_id ?? '')
          )
        ),
      ].sort((a, b) => a - b);

      for (const pos of positions) {
        const label =
          positions.length > 1 ? `${item.name} ${pos}` : item.name;

        columnSpecs.push({
          id: `custom_${item.id}_${pos}`,
          label,
          resolve: (slot) => {
            const field = (fieldsBySlot.get(slot.id) ?? []).find(
              (entry) => entry.schedule_id === `${item.id}_${pos}`
            );

            if (!field) return undefined;

            const name = personName(
              schedulesDutiesGetFieldValue(slot.schedule, field, dataView)
            );

            return name.length > 0 ? { name } : undefined;
          },
        });
      }
    }

    const columns: DutiesTableColumnType[] = columnSpecs.map(
      ({ id, label }) => ({
        id,
        label,
      })
    );

    const rows: DutiesTableRowType[] = slots.map((slot) => {
      const cells: Record<string, DutiesTableCellType | undefined> = {};

      if (!slot.event) {
        for (const spec of columnSpecs) {
          const cell = spec.resolve(slot);
          if (cell) cells[spec.id] = cell;
        }
      }

      return {
        id: slot.id,
        date: slot.date,
        event: slot.event,
        cells,
      };
    });

    return { columns, rows };
  };

  const handleExportSchedules = async (settings: DutiesExportSettings) => {
    if (!canExport || isProcessing) return;

    try {
      setIsProcessing(true);

      const config = schedulesDutiesConfig();

      const weeks = schedules.filter(
        (schedule) => schedule.weekOf >= startWeek && schedule.weekOf <= endWeek
      );

      let blob: Blob;

      if (settings.template === 'table') {
        const table = config
          ? dutyTable(weeks, config)
          : { columns: [], rows: [] };

        const hasAssignments = table.rows.some((row) =>
          Object.values(row.cells).some((cell) => Boolean(cell?.name))
        );

        if (!hasAssignments || table.columns.length === 0) {
          throw new Error('tr_dutiesExportEmpty');
        }

        blob = await pdf(
          <TemplateMeetingDutiesTable
            columns={table.columns}
            rows={table.rows}
            congregation={congregation}
            lang={sourceLang}
            orientation={settings.orientation}
            fontSize={settings.fontSize}
          />
        ).toBlob();
      } else {
        const duties = config ? dutyCards(weeks, config) : [];
        const hasAssignments = duties.some((card) =>
          card.rows.some((row) => row.persons.length > 0)
        );
        if (!hasAssignments) throw new Error('tr_dutiesExportEmpty');

        blob = await pdf(
          <TemplateMeetingDuties
            duties={duties}
            congregation={congregation}
            lang={sourceLang}
            orientation={settings.orientation}
            fontSize={settings.fontSize}
          />
        ).toBlob();
      }

      const filename = `MD_${startWeek.replaceAll('/', '')}-${endWeek.replaceAll('/', '')}.pdf`;

      saveAs(blob, filename);

      setIsProcessing(false);
      onClose?.();
    } catch (error) {
      console.error(error);

      setIsProcessing(false);

      displaySnackNotification({
        header: getMessageByCode('error_app_generic-title'),
        message: getMessageByCode((error as Error).message),
        severity: 'error',
      });
    }
  };

  return {
    canExport,
    isProcessing,
    orientation,
    fontSize,
    template,
    handleSetStartWeek,
    handleSetEndWeek,
    handleSetOrientation,
    handleSetFontSize,
    handleSetTemplate,
    handleExportSchedules,
  };
};

export default useDutiesExport;
