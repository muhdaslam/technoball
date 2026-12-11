import { Card, CardHeader, cx } from '../../../components/ui';
import { groupsDone, groupsOf, shownGroups } from '../../../lib/selectors';
import { isDone } from '../../../lib/format';
import { TablesPanel } from './Panel';
import { MirrorBracket } from './MirrorBracket';
import { Celebration } from './Celebration';

// Each knockout, rounds outermost first: [title, left-half ids, right-half ids], then its final.
const KNOCKOUTS = {
  classic: {
    rounds: [
      ['Pre-quarters', ['PQ1', 'PQ3', 'PQ5', 'PQ7'], ['PQ2', 'PQ4', 'PQ6', 'PQ8']],
      ['Quarters', ['QF1', 'QF3'], ['QF2', 'QF4']],
      ['Semi', ['SF1'], ['SF2']],
    ],
    final: 'F', finalTitle: 'Final · 9:10', name: 'Classic',
  },
  plate: {
    rounds: [
      ['Quarters', ['PLQF1', 'PLQF3'], ['PLQF2', 'PLQF4']],
      ['Semi', ['PLSF1'], ['PLSF2']],
    ],
    final: 'PLF', finalTitle: 'Final · 8:30', name: 'Plate', cup: 'plate',
  },
  masters: { rounds: [['Semi-final', ['MSF1'], ['MSF2']]], final: 'MF', finalTitle: 'Final', name: 'Masters', label: false, small: true },
  ladies: { rounds: [['Semi-final', ['LSF1'], ['LSF2']]], final: 'LF', finalTitle: 'Final', name: 'Ladies', label: false, small: true },
};

/**
 * A bracket starts from the first round that still has games to play: finished rounds drop away
 * (pre-quarters → quarters → semis), and once the semis are done only the final is left.
 */
function liveRounds(rounds, byId) {
  let start = 0;
  while (start < rounds.length && [...rounds[start][1], ...rounds[start][2]].every((id) => isDone(byId[id]))) start++;
  return rounds.slice(start);
}

/**
 * One category's knockout: the mirrored bracket (re-animating each time a finished round drops),
 * then, once its final is played, the champions celebration in the same place.
 */
function KnockoutSection({ cat, byId, note }) {
  const k = KNOCKOUTS[cat];
  const final = byId[k.final];
  if (isDone(final) && final.winner) {
    return (
      <section>
        <CardHeader title={`${k.name} · Champions`} note="Technoball 7.0" />
        <Celebration match={final} title={`${k.name} champions`} year={k.small ? null : 'Technoball 7.0'} small={k.small} trophy={k.cup} />
      </section>
    );
  }
  const rounds = liveRounds(k.rounds, byId);
  return (
    <section>
      <CardHeader title={`${k.name} · Road to the final`} note={note} />
      <MirrorBracket key={rounds[0]?.[0] ?? 'Final'} byId={byId} label={k.label} animate
        titles={rounds.map((r) => r[0])} finalTitle={k.finalTitle}
        left={rounds.map((r) => r[1])} right={rounds.map((r) => r[2])} final={k.final} />
    </section>
  );
}

/** Classic and Plate, side by side in the slot the classic tables used. */
function BracketsPanel({ byId }) {
  return (
    <Card className="panel brackets" style={{ gridColumn: '1 / -1' }}>
      <KnockoutSection cat="classic" byId={byId} note="Level at full time → penalties" />
      <div className="brackets-sep" />
      <KnockoutSection cat="plate" byId={byId} note="Third-placed teams" />
    </Card>
  );
}

/** Masters or Ladies knockout in its tables' slot. */
const SemisPanel = ({ cat, byId, note }) => (
  <Card className="panel brackets brackets-semis"><KnockoutSection cat={cat} byId={byId} note={note} /></Card>
);

/**
 * Kids: KA, KB and KC; once those three are done the final group joins, shown first. When the
 * final group is complete (and its top spot settled, toss included) the champions celebration
 * takes the slot.
 */
function KidsPanel({ data }) {
  const kf = data.groups.find((g) => g.id === 'KF');
  const top = kf.rows[0];
  if (kf.complete && top.resolved) {
    return (
      <Card className="panel brackets brackets-semis" style={{ gridColumn: '1 / -1', minHeight: 186 }}>{/* same height as the Kids tables it replaces */}
        <section>
          <CardHeader title="Kids · Champions" note="Technoball 7.0" />
          <Celebration small title="Kids champions" winner={top.team}
            detail={<>Topped the final group · <b>{top.pts} pts</b>{kf.manual ? ' · decided on a toss' : ''}</>} />
        </section>
      </Card>
    );
  }
  const groups = shownGroups(data, 'kids');
  const finalStage = groups.some((g) => g.id === 'KF');
  return <TablesPanel data={data} title="Kids" note={finalStage ? 'Group winners → final group · Ground 3' : '6:10 PM · Ground 3'} groups={groups} cols={groups.length} sepAfter={finalStage ? 1 : 0} wide />;
}

/**
 * The one TV board, all day. Each category's slot shows its points tables during its group stage,
 * then its mirrored bracket once all its groups are complete: Classic + Plate in the top slot,
 * Masters and Ladies in theirs. Kids stays as tables (its final is a group).
 */
export function GroupsBoard({ data, byId }) {
  const brackets = groupsDone(data, 'classic');
  return (
    <div className={cx('board board-grid fade', brackets && 'with-brackets')}>
      {brackets
        ? <BracketsPanel byId={byId} />
        : <TablesPanel data={data} title="Classic · Points table" note="Top 2 → Pre-QF · 3rd → Plate" groups={groupsOf(data, 'classic')} cols={4} wide />}
      {groupsDone(data, 'masters')
        ? <SemisPanel cat="masters" byId={byId} note="Semis 8:10 PM · Final 8:50 PM" />
        : <TablesPanel data={data} title="Masters" note="Starts 3:30 PM · Ground 3" groups={groupsOf(data, 'masters')} cols={2} />}
      {groupsDone(data, 'ladies')
        ? <SemisPanel cat="ladies" byId={byId} note="Ground 3 · by 8:30 PM" />
        : <TablesPanel data={data} title="Ladies" note="6:10 PM · Ground 3" groups={groupsOf(data, 'ladies')} cols={2} />}
      <KidsPanel data={data} />
    </div>
  );
}
