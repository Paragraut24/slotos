import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { FATIGUE_WEIGHTS } from '../../constants/schedule';
import { SkaterArt } from './SkatingMascot';

const QUESTIONS = [
  ['How many people can I schedule?', 'Add 2–6 teammates and compare one, two or three-hour windows from Monday to Saturday, 8 AM to 7 PM.'],
  ['Do I need an AI key?', 'You can paint classes by hand or paste text offline with the key field empty. With a Gemini key, the importer sends your screenshot or pasted text to Gemini for extraction. The key stays in session storage.'],
  ['Where does my schedule go?', 'SlotOS saves your current week in local storage in this browser. Clearing site data removes that copy. Save a share link if you want to reopen the week on another device.'],
  ['Can everyone edit the same link?', 'Each link contains a snapshot of the team and its timetable. Anyone with the link can open a copy. Send a new link after making changes.'],
  ['What if nobody shares a free hour?', 'Open Near to see times with one conflict. Check who is busy and decide together whether that person can skip the meeting.'],
];

const CLASSES = [
  { day: 'Mon', hour: '10 AM', type: 'Lecture' },
  { day: 'Tue', hour: '2 PM', type: 'Lab' },
  { day: 'Wed', hour: '10 AM', type: 'Lab' },
];

interface StorySkaterProps {
  pose: 'watch' | 'cheer' | 'calendar';
  tip: string;
}

export function StorySkater({ pose, tip }: StorySkaterProps) {
  const target = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 0.4, 0.65, 1], ['-65%', '0%', '0%', '45%']);
  const spin = useTransform(scrollYProgress, [0, 0.4, 0.65, 1], [0, 540, 540, 900]);
  const scale = useTransform(scrollYProgress, [0.08, 0.32], [0.75, 1]);

  return (
    <div className="story-stage" ref={target}>
      <motion.div className="story-rider" style={{ x: reduced ? 0 : x }}>
        <motion.p className="story-speech" style={{ scale: reduced ? 1 : scale }}>{tip}</motion.p>
        <SkaterArt pose={pose} rotation={reduced ? undefined : spin} />
      </motion.div>
    </div>
  );
}

export function GroupChat() {
  const reduced = useReducedMotion();
  return (
    <section className="story-row">
      <div>
        <h2 className="font-display">Still asking the group chat?</h2>
        <StorySkater pose="watch" tip="I checked all three timetables. Tuesday at 2!" />
      </div>
      <div className="story-chat">
        {['Asha · Tuesday at 10?', 'Dev · Lab till noon. What about 1?', 'Mira · I’ve got a lecture till 2.', 'SlotOS · Tuesday, 2–3 PM works for all three.'].map((message, index) => (
          <motion.p key={message} initial={reduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: index * 0.15 }}>
            {message}
          </motion.p>
        ))}
      </div>
    </section>
  );
}

function StaminaExample() {
  const [breakFirst, setBreakFirst] = useState(false);
  const { BASE_SCORE, POST_LAB_ADJACENCY, LONG_STREAK } = FATIGUE_WEIGHTS;
  const score = breakFirst ? BASE_SCORE : BASE_SCORE + POST_LAB_ADJACENCY + LONG_STREAK;
  return (
    <section className="story-row story-dark">
      <div>
        <h2 className="font-display">Free, but running on empty?</h2>
        <p>Everyone has labs from 1 to 4 PM. Compare two open hours and see how a break changes the stamina score.</p>
      </div>
      <div className="story-meter">
        <div className="flex gap-2" role="group" aria-label="Example meeting time">
          {['4 PM', '5 PM'].map((time, index) => (
            <button type="button" key={time} className="landing-button"
              aria-pressed={breakFirst === Boolean(index)} onClick={() => setBreakFirst(Boolean(index))}>
              {time}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <strong className="font-display">{score}<small> / 100</small></strong>
          <div className="story-bar"><div style={{ width: score + '%' }} /></div>
          <p>{breakFirst ? 'An hour to recharge and a clear hour after the meeting.'
            : `Straight out of lab (${POST_LAB_ADJACENCY}) and into a fourth busy hour (${LONG_STREAK}).`}</p>
        </div>
      </div>
    </section>
  );
}

function AlmostFreeExample() {
  const [optional, setOptional] = useState(false);
  return (
    <section className="story-row story-soft">
      <div>
        <h2 className="font-display">Almost Free</h2>
        <p>Tuesday at 2 works for Asha, Dev and Mira. Jay has a lab. Try making Jay optional for this example.</p>
        <label className="story-toggle">
          <input type="checkbox" checked={optional} onChange={event => setOptional(event.target.checked)} />
          Make Jay optional
        </label>
        <p role="status" className="font-bold">
          {optional ? '2–3 PM is open for all 3 required teammates.' : '3 of 4 free. Jay’s lab blocks this hour.'}
        </p>
      </div>
      <StorySkater pose={optional ? 'cheer' : 'watch'} tip={optional ? 'We’ve got a time! Jay keeps his lab.' : 'One clash. Can Jay sit this one out?'} />
    </section>
  );
}

function ImportExample() {
  const [converted, setConverted] = useState(false);
  return (
    <section className="story-row">
      <div>
        <h2 className="font-display">From photo to week.</h2>
        <p>Give Gemini a timetable screenshot, then review the lectures and labs before adding them. Preview a sample week here without uploading anything.</p>
        <button type="button" className="landing-button" onClick={() => setConverted(!converted)}>
          {converted ? 'Show original timetable' : 'Preview sample import'}
        </button>
      </div>
      <div className="story-paper" data-converted={converted} aria-live="polite">
        <h3 className="font-display">{converted ? 'Weekly grid' : 'Class timetable'}</h3>
        {converted ? (
          <table>
            <thead><tr><th>Time</th>{CLASSES.map(item => <th key={item.day}>{item.day}</th>)}</tr></thead>
            <tbody>{['10 AM', '2 PM'].map(hour => (
              <tr key={hour}>
                <th>{hour}</th>
                {CLASSES.map(item => <td key={item.day}>{item.hour === hour ? item.type : null}</td>)}
              </tr>
            ))}</tbody>
          </table>
        ) : CLASSES.map(item => (
          <p key={item.day} className="flex justify-between"><b>{item.day}</b>{item.type} · {item.hour}</p>
        ))}
      </div>
    </section>
  );
}

export function FeatureStory() {
  return (
    <>
      <StaminaExample />
      <AlmostFreeExample />
      <ImportExample />
      <section className="story-row story-mint">
        <h2 className="font-display">Your week, your call.</h2>
        <div>
          <p>Start without an account. SlotOS saves the week in this browser. Use a share link to give teammates a copy of the whole schedule, including names and busy hours.</p>
          <p>Only sharing the meeting? Download the selected time as an .ics file for your calendar.</p>
        </div>
      </section>
      <section className="story-row" id="questions">
        <h2 className="font-display">Quick questions</h2>
        <div>
          {QUESTIONS.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
