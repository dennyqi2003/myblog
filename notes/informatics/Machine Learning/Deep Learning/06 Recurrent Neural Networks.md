[^Date]: 2026.12.18
[^Title]: Recurrent Neural Networks
[^Tag]: Informatics, Machine Learning, Deep Learning
[^Order]: 6

## Recurrent Neural Networks

### RNN Architecture

循环神经网络(recurrent neural network, RNN)是一种用来处理序列数据的架构。

以next symbol prediction为例，假设字母表里只有h、e、l、o四个字母，我们希望模型能通过预测next symbol来拼单词。比如，在读完“h”以后预测下一个字母是e，读完“he”以后预测下一个字母是l，读完“hel”以后预测下一个字母是l，读完“hell”以后预测下一个字母是o。在这个例子里，预测实际上是一个“四分类问题”。而注意到，在读完“hel”和“hell”时，模型最后读到的字母都是l，但我们希望模型给出不同的预测结果。可见，为了预测下一个字母，模型需要知道前面读到了哪些字母。一个很自然的想法是，每读完一个字母，就学习一组<u>关于目前为止读到的整个字符串的表征</u>。而读到一个新的字母时，就要在原有的表征的基础上，结合新读到的字母，重新计算这组表征。这样一来，无论已经读到了多少个字母，我们始终只需要维护固定数量的表征。

设词表为$\mathcal V$，其中$|\mathcal V|=K$，输入是一列符号$s_1,s_2,\cdots,s_T$，其中$s_t\in\mathcal V$。首先要为$\mathcal{V}$中每个符号选一个特定的$\mathbb{R}^{p}$中的向量表示，这样序列就可以表示为向量的序列$x_1,\cdots,x_T$。假设用$n$个实数来维护历史表征，那么令$h_t\in\mathbb{R}^n$，称为“隐状态(hidden state)”。其中$h_0=0$。引入待学习参数$U\in\mathbb{R}^{n\times n}$、$W\in\mathbb{R}^{n\times p}$和$b\in\mathbb{R}^n$，在读到第$t$个输入$x_t$时，做更新：

$$
h_t=g(Uh_{t-1}+Wx_t+b)
$$

其中$g$为激活函数，它为模型引入非线性，通常取$\tanh(x)=\dfrac{e^{x}-e^{-x}}{e^x+e^{-x}}$。$W$可以看作embedding。$U$是RNN中的一个关键设计，它可以看作对历史信息的一种控制与筛选机制。例如，当$U$取单位矩阵$I$时，历史信息$W x_1,W x_2,\cdots$只会做简单累加；当$U=0$时，模型会直接遗忘所有历史信息；当$U=0.9I$时，模型会以等比数列的方式对历史信息做权重衰减；等等。

为了做预测，再引入一个待学习参数$V\in\mathbb{R}^{K\times n}$用来做预测。在预测$s_t$的next symbol时，令

$$
F_t=Vh_t
$$

这是一个$K$维向量，把它看作一个打分表，做softmax预测概率：
$$
P(s_{t+1}\mid s_{1},\cdots,s_t)=\text{softmax}_{s_{t+1}}(F_t) =\frac{e^{F_{t}^{(s_{t+1})}}}{\sum\limits_{v\in\mathcal V} e^{F_{t}^{(v)}}}
$$

用一个训练好的RNN生成序列时，每次把新生成字符接到已经生成的字符序列上，这称为“自回归(autoregressive)”的预测方式。

可以看到，RNN的待学习参数规模与序列长度$T$无关。换言之，一套固定的权重理论上可以处理任意长度的序列。模型反复把同一套权重应用在新的$x_t$和新的隐状态$h_{t-1}$上，所以这个架构称为“循环(recurrent)”架构。

### Back-Propagation Through Time

继续以next symbol prediction为例。RNN的训练样本集对应一个（或多个）符号串$s_1,s_2,\cdots,s_T$。记$\theta=(U,W,b,V)$，那么似然函数为

$$
L(\theta)=\prod\limits_{t=1}^{T}P(s_t\mid s_1,\cdots,s_{t-1})
$$

> 对于$t=1$时，模型需要给出上下文为空时的预测。为了处理类似这样的边界条件，RNN一般会引入特殊字符`BOS`(beginning of sequence)和`EOS`(end of sequence)，给训练集里的每个序列的开头加上BOS，结尾加上EOS。

由最大似然估计，我们要找$L(\theta)$的最大值点。目标函数设为似然函数的负对数$J(\theta)=-\log L(\theta)$。

代入$P(s_{t+1}\mid s_1,\cdots,s_t)=\dfrac{e^{F_t^{(s_{t+1})}}}{\sum\limits_{v\in\mathcal V}e^{F_t^{(v)}}}$，计算可得
$$
\begin{aligned}
J(\theta)&=-\log L(\theta)\\
&=-\sum_{t=1}^{T-1}\log\frac{e^{F_t^{(s_{t+1})}}}{\sum\limits_{v\in\mathcal V}e^{F_t^{(v)}}}\\
&=\sum_{t=1}^{T-1}\left(\log\sum_{v\in\mathcal V}e^{F_t^{(v)}}-F_t^{(s_{t+1})}\right)
\end{aligned}
$$
令$\ell_t=\log\sum\limits_{v\in\mathcal V}e^{F_t^{(v)}}-F_t^{(s_{t+1})}$，则$J(\theta)=\sum\limits_{t=1}^{T-1}\ell_t$。根据梯度下降的迭代公式$\theta\leftarrow\theta-\eta\dfrac{\partial J}{\partial\theta}$，我们要计算梯度$\dfrac{\partial J}{\partial\theta}$。为此只需计算$\dfrac{\partial\ell_t}{\partial\theta}$。根据$\theta=(U,W,b,V)$，分四部分来计算。

首先计算$\dfrac{\partial\ell_t}{\partial V}$。记$V$的第$v$行为$(V^{(v)})^\top$。根据$F_t=Vh_t$，有$F_t^{(v)}=(V^{(v)})^\top h_t$。由链式法则
$$
\begin{aligned}
\frac{\partial\ell_t}{\partial V^{(v)}}
&=\frac{\partial\ell_t}{\partial F_t^{(v)}}\frac{\partial F_t^{(v)}}{\partial V^{(v)}}\\
&=\frac{\partial\left(\log\sum\limits_{u\in\mathcal V}e^{F_t^{(u)}}-F_t^{(s_{t+1})}\right)}{\partial F_t^{(v)}}\cdot\frac{\partial\left((V^{(v)})^\top h_t\right)}{\partial V^{(v)}}\\
&=\left(\frac{e^{F_t^{(v)}}}{\sum\limits_{u\in\mathcal V}e^{F_t^{(u)}}}-\mathbb 1[v=s_{t+1}]\right)h_t\\
&=\left(\text{softmax}_v(F_t)-\mathbb 1[v=s_{t+1}]\right)h_t
\end{aligned}
$$
令$\varepsilon_t\in\mathbb R^K$，满足$\varepsilon_t^{(v)}=\text{softmax}_v(F_t)-\mathbb 1[v=s_{t+1}]$，得到
$$
\frac{\partial\ell_t}{\partial V}=\varepsilon_th_t^\top
$$
下面计算$\dfrac{\partial\ell_t}{\partial U}$。$\ell_t$是关于$F_t$的函数，$F_t$是关于$U$和$h_t$的函数。其中$h_t=g(z_t)$，$z_t=Uh_{t-1}+Wx_t+b$。这是一个递推式，$h_{t-1}$可以继续展开为$g(z_{t-1})$，依次类推。因此，$\ell_t$对$U$本质上需要先把表达式展开到$h_1$。为了方便书写，暂时把每一层的$U$看作$t$个不同的矩阵$U^{[1]},\cdots,U^{[t]}$，其中$z_k=U^{[k]}h_{k-1}+Wx_k+b$。根据链式法则

$$
\dfrac{\partial\ell_t}{\partial U}
=\sum\limits_{k=1}^t\dfrac{\partial\ell_t}{\partial U^{[k]}}
$$

$\ell_t$对$U^{[k]}$求导时，只需把$\ell_t$展开到第$k$层，也即$\ell_t=(\cdots g(\cdots g(z_k)))$，$z_k=U^{[k]}h_{k-1}+Wx_k+b$。那么，$\dfrac{\partial\ell_t}{\partial U^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}\dfrac{\partial z_k}{\partial U^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}h_{k-1}^\top$。令$\delta_{t,k}=\dfrac{\partial\ell_t}{\partial z_k}\in\mathbb R^n$，则$\dfrac{\partial\ell_t}{\partial U}=\sum\limits_{k=1}^t\delta_{t,k}h_{k-1}^\top$。

下面计算$\delta_{t,k}$：

对于第$t$层，也即$k=t$时，有$\delta_{t,t}=\dfrac{\partial\ell_t}{\partial z_t}=\dfrac{\partial\ell_t}{\partial F_t}\dfrac{\partial F_t}{\partial h_t}\dfrac{\partial h_t}{\partial z_t}=g'(z_t)\cdot(V^\top \varepsilon_t)$。

对于第$t-1$层，也即$k=t-1$时，$\delta_{t,t-1}=\dfrac{\partial\ell_t}{\partial z_{t-1}}=\dfrac{\partial\ell_t}{\partial z_t}\dfrac{\partial z_t}{\partial h_t}\dfrac{\partial h_t}{\partial z_{t-1}}=g'(z_{t-1})\cdot\left((U^{[t]})^\top\delta_{t,t}\right)=g'(z_{t-1})\cdot(U^\top\delta_{t,t})$。

对于第$t-2$层，也即$k=t-2$时，$\delta_{t,t-2}=\dfrac{\partial\ell_t}{\partial z_{t-2}}=\dfrac{\partial\ell_t}{\partial z_{t-1}}\dfrac{\partial z_{t-1}}{\partial h_{t-2}}\dfrac{\partial h_{t-2}}{\partial z_{t-2}}=g'(z_{t-2})\cdot\left((U^{[t-1]})^\top\delta_{t,t-1}\right)=g'(z_{t-2})\cdot(U^\top\delta_{t,t-1})$。

以此类推会发现，求导的结果也是一个递推式，第$k$层$\delta_{t,k}$总是可以复用$\delta_{t,k+1}$层求导的结果：
$$
\delta_{t,k}=g'(z_k)\cdot(U^\top\delta_{t,k+1})
$$
这和MLP的反向传播的计算原理是一样的：MLP是在不同的层之间传播（横向），RNN是在同一个层关于时间$t$的迭代之间传播（纵向）。所以把RNN里这种计算梯度方式称为“关于时间的反向传播(back-propagation through time, BPTT)”。换言之，如果把RNN沿着时间展开，它就等效于一个$T$层的前馈神经网络（其实我们在计算梯度时就用到了这种等效）。从这个视角看，RNN相当于一种“参数共享”的多层神经网络，且网络深度$T$可以在test-time时灵活变化。这是“recurrent”架构（或“loop”架构）的特点，“recurrent GNN”、“looped transformer”都有这样的特点，训练时都需要做关于时间的反向传播。

下面计算$\dfrac{\partial\ell_t}{\partial W}$。和$U$一样，$W$也需要展开到最后一层。不过这里可以复用上面算出来的$\delta$：$\dfrac{\partial\ell_t}{\partial W^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}\dfrac{\partial z_k}{\partial W^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}x_k^\top=\delta_{t,k}x_k^\top$。因此$\dfrac{\partial\ell_t}{\partial W}=\sum\limits_{k=1}^t\delta_{t,k}x_k^\top$。

最后计算$\dfrac{\partial\ell_t}{\partial b}$。同理，有$\dfrac{\partial\ell_t}{\partial b^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}\dfrac{\partial z_k}{\partial b^{[k]}}=\dfrac{\partial\ell_t}{\partial z_k}=\delta_{t,k}$。因此$\dfrac{\partial\ell_t}{\partial b}=\sum\limits_{k=1}^t\delta_{t,k}$。

综上所述

$$
\begin{aligned}
\dfrac{\partial J}{\partial V}&=\sum\limits_{t<T}\varepsilon_th_t^\top\\
\dfrac{\partial J}{\partial U}&=\sum\limits_{t<T}\sum\limits_{k\in[t]}\delta_{t,k}h_{k-1}^\top\\
\dfrac{\partial J}{\partial W}&=\sum\limits_{t<T}\sum\limits_{k\in[t]}\delta_{t,k}x_k^\top\\
\dfrac{\partial J}{\partial b}&=\sum\limits_{t<T}\sum\limits_{k\in[t]}\delta_{t,k}
\end{aligned}
$$

其中，$\delta_{t,1},\cdots,\delta_{t,t}$只需计算一次。

## Long Short-Term Memory

### Vanishing Gradient

在BPTT计算$\delta_{t,k}$时，$\delta_{t,k}=g'(z_k)\cdot(U^\top\delta_{t,k+1})$这一递推式意味着每次计算更早的$k$时，就要先乘一次$U$再乘一次$g'(z_k)$。这形成了一种累乘效应：从整体上来看，只要这个累乘没有恰好达到某个平衡点，而是“每次缩小一点点”或是“每次放大一点点”，就会随着BPTT中$k$的减小而出现“梯度消失(vanishing gradient)”或者“梯度爆炸(exploding gradient)”。“梯度爆炸”意味着用来更新的梯度会越来越大，这会使得训练过程中参数总是在剧烈地震荡，导致无法收敛。

如果说我们可以用[梯度裁剪](/post/19wpor/#gradient-clipping)等方法控制“梯度爆炸”的问题，那么“梯度消失”则对应着一个更无法绕开的问题：“梯度消失”意味着$k$越小的层越没法参与到梯度下降的更新过程中来，所以模型总是容易把注意力放在更近的历史信息而不是更早的历史信息里。例如在一个自然语言的例子里，当我们要预测“The writer of the books (?)”时，正确答案是“is”，因为主语是“writer”。但是如果出现梯度消失，模型总是容易更关注更近的对象，于是容易根据复数名词books回答“are”。

### LSTM Architecture

RNN的架构容易产生梯度消失，其直观原因在于$U$同时承担了两个任务：它既需要结合当前的输入和历史信息学习表征，同时还需要配合激活函数$g$保证其对范数的缩放控制在一个平衡点。这个平衡点即使存在，也可能很难被梯度下降找到。“长短期记忆网络(long short-term memory, LSTM)”试图通过增加模型结构解决这个问题。

读取新的输入$x_t$时，按原先RNN的方式学习表征，记为$\tilde c_t$：
$$
\tilde c_t=g(U_ch_{t-1}+W_cx_t+b_c)
$$
额外维护一个$c_t\in\mathbb R^n$负责记录所有历史状态，称为“记忆单元(memory cell)”。$\tilde c_t$先被一个“输入门(input gate)”筛选，选择性地累加到记忆单元上。其中，输入门由一个学习出来的$i_t\in(0,1)^n$控制，$i_t$本身也用RNN的方式学习：
$$
\begin{aligned}
i_t&=\sigma(U_ih_{t-1}+W_ix_t+b_i)\\
c_t&=c_{t-1}+i_t\cdot\tilde c_t
\end{aligned}
$$
通过sigmoid函数，$i_t$的每一维被建模为一个$(0,1)$内的实数。当$i_t$接近$0$时，输入门关闭，$c_t$不会被写入记忆单元；当$i_t$接近1时，输入门打开。

> 这意味着新信息刚进来时输入门就要决定它要不要被写入记忆单元，不能反悔。这是LSTM和transformer之间的一个关键区别。

还可以选择引入“遗忘门(forget gate)”，它可以用来擦除记忆单元上某几个维度的信息。用RNN的方式学习一个向量$f_t\in(0,1)^n$，它的每一维同样用sigmoid函数建模：
$$
\begin{aligned}
f_t&=\sigma(U_fh_{t-1}+W_fx_t+b_f)\\
c_t&=f_t\cdot c_{t-1}+i_t\cdot\tilde c_t
\end{aligned}
$$
做预测时，也未必总是会用到记忆单元中的全部信息。为此再引入一个向量$o_t\in(0,1)^n$，称为“输出门(output gate)”：
$$
\begin{aligned}
o_t&=\sigma(U_oh_{t-1}+W_ox_t+b_o)\\
h_t&=o_t\cdot g(c_t)
\end{aligned}
$$
从隐藏状态解码的过程和RNN相同
$$
F_t=Vh_t
$$
和普通RNN一样，LSTM也需要BPTT来计算梯度。它之所以能缓解梯度消失的问题，在于它实际上<u>在学习哪些梯度应该消失</u>。模型学习遗忘门和输入门，从结果上就发生了一种特殊的“梯度消失”。一段被丢弃的信息永远会产生0的梯度，这些信息被模型当做“短期记忆(short-term memory)”。而对一部分信息，遗忘门会一直取$1$，这样的信息会一直留在记忆里，成为“长期记忆(long-term memory)”。

> 当然，如果遗忘门学出来的$f_t$不够接近1，还是会面临梯度消失的问题。

## Gated Recurrent Unit

“门控循环单元(gated recurrent unit, GRU)”首先对LSTM做了一个简化，它要求LSTM的$f_t+i_t=1$恒成立，并且把记忆单元合并到了$h_t$里。引入$u_t\in(0,1)^n$，称为“更新门(update gate)”，用它统一控制遗忘和输入。另一方面，GRU不用LSTM的输出门，而引入了$r_t\in(0,1)^n$，称为“重置门(reset gate)”。
$$
\begin{aligned}
u_t&=\sigma(U_uh_{t-1}+W_ux_t+b_u)\\
r_t&=\sigma(U_rh_{t-1}+W_rx_t+b_r)\\
\tilde h_t&=g(U_h(r_t\cdot h_{t-1})+W_hx_t+b_h)\\
h_t&=(1-u_t)\cdot h_{t-1}+u_t\cdot\tilde h_t\\
\end{aligned}
$$
在许多任务上，GRU和LSTM的效果相近。
## Bidirectional RNN

到目前为止我们一直在用next symbol prediction的例子。在这个例子里，读到第$t$个符号时总是只能根据$s_1,\cdots,s_t$来做预测。而有些任务允许我们根据后文预测前文，比如完形填空。

对于这样的问题，可以用两个RNN分别从前往后和从后往前读同一个句子，这称为“双向RNN(bidirectional RNN)”。这样，在第$t$个位置上，我们就有了一组关于$s_1,\cdots,s_t$的表征$h_t^+$，以及一组关于$s_t,\cdots,s_T$的表征$h_t^-$。
$$
\begin{aligned}
h_t^+&=g(U^+h_{t-1}^++W^+ x_t+b^+)\\
h_t^-&=g(U^-h_{t+1}^-+W^- x_t+b^-)
\end{aligned}
$$
做预测时，引入待学习参数$V\in\mathbb R^{K\times 2n}$，令

$$
F_t=V\begin{bmatrix}h_{t-1}^+\\h_{t+1}^-\end{bmatrix}
$$
对$F_t$做softmax就得到预测的概率分布。

> 双向RNN里，两个方向的RNN也都可以换成LSTM或GRU。

## Reference

[1] Goodfellow, I., Bengio, Y., & Courville, A. (2016). Deep Learning. Chapter 10: Sequence Modeling: Recurrent and Recursive Nets
[2] Andrew Ng - Deep Learning Specialization, Course 5: Sequence Models
[3] Zhang, A., Lipton, Z. C., Li, M., & Smola, A. J. Dive into Deep Learning. Chapters: Recurrent Neural Networks; Modern Recurrent Neural Networks
[4] Stanford CS224n Lecture Notes - Language Models and Recurrent Neural Networks; Vanishing Gradients and Fancy RNNs